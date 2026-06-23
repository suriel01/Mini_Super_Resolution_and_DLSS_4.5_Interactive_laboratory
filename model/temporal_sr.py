import os
import argparse
import urllib.request
import numpy as np
import torch
import torch.nn as nn
import torch.nn.functional as F
import torch.optim as optim
from torch.utils.data import Dataset, DataLoader
import torchvision
import torchvision.transforms as transforms
import matplotlib.pyplot as plt

# =====================================================================
# 1. WARPING UTILITY (SPATIAL TRANSFORMER NETWORK)
# =====================================================================

def warp(img, flow):
    B, C, H, W = img.shape
    device = img.device
    yy, xx = torch.meshgrid(
        torch.arange(0, H, device=device, dtype=torch.float32),
        torch.arange(0, W, device=device, dtype=torch.float32),
        indexing='ij'
    )
    grid = torch.stack((xx, yy), dim=0).unsqueeze(0).repeat(B, 1, 1, 1)
    vgrid = grid + flow
    vgrid_x = 2.0 * vgrid[:, 0] / max(W - 1, 1) - 1.0
    vgrid_y = 2.0 * vgrid[:, 1] / max(H - 1, 1) - 1.0
    vgrid_normalized = torch.stack((vgrid_x, vgrid_y), dim=-1)
    return F.grid_sample(img, vgrid_normalized, mode='bilinear', padding_mode='reflection', align_corners=True)


# =====================================================================
# 2. REAL DATASET GENERATOR (REDS Subset Proxy via CIFAR-10)
# =====================================================================

class RealVideoDataset(Dataset):
    """
    Simulates a Video Super-Resolution Dataset (like REDS) using real high-resolution images.
    It crops a moving window with sub-pixel motion vectors to simulate panning video sequences.
    This creates realistic high-frequency detail for demonstrating the Super-Resolution capability.
    """
    def __init__(self, root='./data', train=True, seq_len=5, hr_size=128, scale_factor=4):
        self.seq_len = seq_len
        self.hr_size = hr_size
        self.scale_factor = scale_factor
        self.lr_size = hr_size // scale_factor
        self.train = train
        
        # We download 5 high-resolution detailed images from Picsum to act as our high-quality world.
        # This allows the model to learn to reconstruct real high-frequency detail.
        self.hr_images = []
        high_res_dir = os.path.join(root, 'high_res')
        os.makedirs(high_res_dir, exist_ok=True)
        
        print("Loading/Downloading High-Resolution Detailed Images...")
        # Picsum image IDs that have sharp details (city skyline, architecture grid, etc.)
        picsum_ids = [10, 1025, 1043, 1074, 1084]
        for pid in picsum_ids:
            img_path = os.path.join(high_res_dir, f"{pid}.jpg")
            if not os.path.exists(img_path):
                url = f"https://picsum.photos/id/{pid}/512/512"
                print(f"Downloading high-res sample image {pid}...")
                try:
                    urllib.request.urlretrieve(url, img_path)
                except Exception as e:
                    print(f"Error downloading {url}: {e}. Creating synthetic fallback...")
                    # Fallback to synthetic pattern if offline
                    self.hr_images.append(self._generate_synthetic_image(512))
                    continue
            
            # Load the image using PIL and transform to tensor
            try:
                from PIL import Image
                img = Image.open(img_path).convert('RGB')
                tensor = transforms.ToTensor()(img)
                self.hr_images.append(tensor)
            except Exception as e:
                print(f"Error loading {img_path}: {e}. Creating synthetic fallback...")
                self.hr_images.append(self._generate_synthetic_image(512))
        
        # If no images could be loaded/downloaded, guarantee at least one synthetic image
        if not self.hr_images:
            self.hr_images.append(self._generate_synthetic_image(512))
            
    def _generate_synthetic_image(self, size=512):
        img = np.zeros((3, size, size), dtype=np.float32)
        xx, yy = np.meshgrid(np.arange(size), np.arange(size))
        # Checkerboard background
        img[0, (xx // 8) % 2 == (yy // 8) % 2] = 0.5
        img[1, (xx // 8) % 2 == (yy // 8) % 2] = 0.5
        img[2, (xx // 8) % 2 == (yy // 8) % 2] = 0.5
        # Circular grid in the center
        cx, cy = size // 2, size // 2
        r = np.sqrt((xx - cx)**2 + (yy - cy)**2)
        img[0, (r.astype(int) % 8 == 0) & (r < size // 3)] = 1.0
        # High-frequency concentric lines
        img[1, (r.astype(int) % 4 == 0) & (r < size // 4)] = 1.0
        # Diagonal lines
        img[2, xx == yy] = 1.0
        img[2, xx == size - 1 - yy] = 1.0
        return torch.from_numpy(img)
        
    def __len__(self):
        return 1000 if self.train else 200
        
    def __getitem__(self, idx):
        # Pick one of the high-res images
        img_idx = idx % len(self.hr_images)
        base_img = self.hr_images[img_idx] # (3, 512, 512)
        
        hr_seq = torch.zeros((self.seq_len, 3, self.hr_size, self.hr_size))
        lr_seq = torch.zeros((self.seq_len, 3, self.lr_size, self.lr_size))
        mv_seq = torch.zeros((self.seq_len, 2, self.hr_size, self.hr_size))
        
        rng = np.random.default_rng(idx)
        
        # Random camera panning velocity
        cam_vx = rng.uniform(-3, 3)
        cam_vy = rng.uniform(-3, 3)
        
        # Start position inside the 512x512 image
        max_shift = int(self.seq_len * max(abs(cam_vx), abs(cam_vy))) + 5
        start_x = rng.integers(10, 512 - self.hr_size - max_shift)
        start_y = rng.integers(10, 512 - self.hr_size - max_shift)
        
        for t in range(self.seq_len):
            # Camera sub-pixel jitter
            jit_x = rng.uniform(-0.5, 0.5) * self.scale_factor
            jit_y = rng.uniform(-0.5, 0.5) * self.scale_factor
            
            crop_x = start_x + int(t * cam_vx)
            crop_y = start_y + int(t * cam_vy)
            
            # Extract HR frame (128x128)
            frame = base_img[:, crop_y:crop_y+self.hr_size, crop_x:crop_x+self.hr_size]
            hr_seq[t] = frame
            
            # Downsample to LR (32x32)
            lr_frame = F.interpolate(frame.unsqueeze(0), size=(self.lr_size, self.lr_size), mode='area').squeeze(0)
            lr_seq[t] = lr_frame
            
            if t == 0:
                mv_seq[t] = torch.zeros((2, self.hr_size, self.hr_size))
            else:
                # Motion vector is displacement from t to t-1
                mv_field = torch.zeros((2, self.hr_size, self.hr_size))
                mv_field[0, :, :] = -cam_vx + (jit_x if t > 0 else 0)
                mv_field[1, :, :] = -cam_vy + (jit_y if t > 0 else 0)
                mv_seq[t] = mv_field
                
        return lr_seq, hr_seq, mv_seq


# =====================================================================
# 3. DLSS 4 ARCHITECTURE: SUPER-RESOLUTION + FRAME GENERATION
# =====================================================================

class ResidualBlock(nn.Module):
    def __init__(self, channels):
        super(ResidualBlock, self).__init__()
        self.conv1 = nn.Conv2d(channels, channels, kernel_size=3, padding=1, bias=False)
        self.bn1 = nn.BatchNorm2d(channels)
        self.relu = nn.ReLU(inplace=True)
        self.conv2 = nn.Conv2d(channels, channels, kernel_size=3, padding=1, bias=False)
        self.bn2 = nn.BatchNorm2d(channels)

    def forward(self, x):
        return self.relu(self.bn2(self.conv2(self.relu(self.bn1(self.conv1(x))))) + x)


class DLSS4Net(nn.Module):
    """
    DLSS 4 architecture supporting both Spatial-Temporal Super Resolution AND
    Multi-Frame Generation (predicting interpolated frames).
    """
    def __init__(self, num_res_blocks=8):
        super(DLSS4Net, self).__init__()
        in_channels = 8
        hidden_channels = 128
        
        self.in_conv = nn.Sequential(
            nn.Conv2d(in_channels, hidden_channels, kernel_size=3, padding=1),
            nn.ReLU(inplace=True)
        )
        
        self.res_blocks = nn.Sequential(*[ResidualBlock(hidden_channels) for _ in range(num_res_blocks)])
        
        # Dual Heads for DLSS 4
        # 1. Super Resolution Head (reconstructs current frame t)
        self.out_sr = nn.Conv2d(hidden_channels, 3, kernel_size=3, padding=1)
        # 2. Frame Generation Head (predicts fake frame at t - 0.5)
        self.out_fg = nn.Conv2d(hidden_channels, 3, kernel_size=3, padding=1)
        
        nn.init.zeros_(self.out_sr.weight)
        nn.init.zeros_(self.out_sr.bias)
        nn.init.zeros_(self.out_fg.weight)
        nn.init.zeros_(self.out_fg.bias)
        
    def forward(self, current_lr_upscaled, warped_history, motion_vectors):
        x = torch.cat([current_lr_upscaled, warped_history, motion_vectors], dim=1)
        out = self.res_blocks(self.in_conv(x))
        
        residual_sr = self.out_sr(out)
        residual_fg = self.out_fg(out)
        
        sr_frame = current_lr_upscaled + residual_sr
        # Generated frame is an AI-blended interpolation between history and current
        gen_frame = (current_lr_upscaled + warped_history) * 0.5 + residual_fg
        
        return torch.clamp(sr_frame, 0.0, 1.0), torch.clamp(gen_frame, 0.0, 1.0)


# =====================================================================
# 4. TRAINING PIPELINE (DLSS 4)
# =====================================================================

def train_model(args):
    device = torch.device('cuda' if torch.cuda.is_available() and not args.cpu else 'cpu')
    print(f"Using device: {device}")
    
    os.makedirs(args.out_dir, exist_ok=True)
    
    # Use real datasets!
    train_dataset = RealVideoDataset(train=True, seq_len=args.seq_len, hr_size=args.hr_size, scale_factor=args.scale)
    val_dataset = RealVideoDataset(train=False, seq_len=args.seq_len, hr_size=args.hr_size, scale_factor=args.scale)
    
    train_loader = DataLoader(train_dataset, batch_size=args.batch_size, shuffle=True)
    val_loader = DataLoader(val_dataset, batch_size=args.batch_size, shuffle=False)
    
    model = DLSS4Net(num_res_blocks=args.res_blocks).to(device)
    optimizer = optim.Adam(model.parameters(), lr=args.lr)
    criterion = nn.L1Loss()
    
    train_losses = []
    
    print("Starting DLSS 4 training loop...")
    for epoch in range(1, args.epochs + 1):
        model.train()
        epoch_loss = 0.0
        
        for batch_idx, (lr_seq, hr_seq, mv_seq) in enumerate(train_loader):
            lr_seq, hr_seq, mv_seq = lr_seq.to(device), hr_seq.to(device), mv_seq.to(device)
            optimizer.zero_grad()
            
            history_sr = F.interpolate(lr_seq[:, 0], size=(args.hr_size, args.hr_size), mode='bilinear', align_corners=True)
            batch_loss = 0.0
            
            for t in range(1, args.seq_len):
                current_lr_up = F.interpolate(lr_seq[:, t], size=(args.hr_size, args.hr_size), mode='bilinear', align_corners=True)
                mvs = mv_seq[:, t]
                warped_history = warp(history_sr, mvs)
                
                # Model predicts SR Frame (t) and Generated Frame (t-0.5)
                pred_sr, pred_gen = model(current_lr_up, warped_history, mvs)
                
                # Ground truth for Frame Gen (t-0.5) is approximated by interpolating HR frames
                gt_gen = (hr_seq[:, t] + hr_seq[:, t-1]) * 0.5
                
                loss_sr = criterion(pred_sr, hr_seq[:, t])
                loss_fg = criterion(pred_gen, gt_gen)
                
                batch_loss += (loss_sr + loss_fg * 0.5)
                history_sr = pred_sr.detach()
            
            batch_loss = batch_loss / (args.seq_len - 1)
            batch_loss.backward()
            optimizer.step()
            epoch_loss += batch_loss.item()
            
            if (batch_idx + 1) % 50 == 0 or (batch_idx + 1) == len(train_loader):
                print(f"Epoch [{epoch}/{args.epochs}] - Batch [{batch_idx+1}/{len(train_loader)}] - Loss: {batch_loss.item():.5f}", flush=True)
            
        avg_epoch_loss = epoch_loss / len(train_loader)
        train_losses.append(avg_epoch_loss)
        print(f"Epoch [{epoch}/{args.epochs}] - Train Loss (SR + FG): {avg_epoch_loss:.5f}")
        
        if epoch == 1 or epoch % 5 == 0 or epoch == args.epochs:
            save_dlss4_samples(model, val_dataset, epoch, device, args.out_dir)

    torch.save(model.state_dict(), os.path.join(args.out_dir, 'dlss4_model.pth'))
    
    plt.figure()
    plt.plot(range(1, args.epochs + 1), train_losses, label='Train Loss')
    plt.title('DLSS 4 Training Curve')
    plt.savefig(os.path.join(args.out_dir, 'loss_curve.png'))
    plt.close()


def save_dlss4_samples(model, dataset, epoch, device, out_dir):
    model.eval()
    with torch.no_grad():
        lr_seq, hr_seq, mv_seq = dataset[0]
        lr_seq, hr_seq, mv_seq = lr_seq.unsqueeze(0).to(device), hr_seq.unsqueeze(0).to(device), mv_seq.unsqueeze(0).to(device)
        
        history_sr = F.interpolate(lr_seq[:, 0], size=(hr_seq.shape[3], hr_seq.shape[4]), mode='bilinear', align_corners=True)
        final_t = lr_seq.shape[1] - 1
        
        for t in range(1, final_t + 1):
            current_lr_up = F.interpolate(lr_seq[:, t], size=(hr_seq.shape[3], hr_seq.shape[4]), mode='bilinear', align_corners=True)
            warped_history = warp(history_sr, mv_seq[:, t])
            pred_sr, pred_gen = model(current_lr_up, warped_history, mv_seq[:, t])
            history_sr = pred_sr
            
        bicubic_img = current_lr_up[0].permute(1, 2, 0).cpu().numpy()
        sr_img = pred_sr[0].permute(1, 2, 0).cpu().numpy()
        gen_img = pred_gen[0].permute(1, 2, 0).cpu().numpy()
        gt_img = hr_seq[0, final_t].permute(1, 2, 0).cpu().numpy()
        
        fig, axes = plt.subplots(1, 4, figsize=(16, 4))
        axes[0].imshow(bicubic_img)
        axes[0].set_title("Bicubic (No AI)")
        axes[0].axis('off')
        
        axes[1].imshow(gen_img)
        axes[1].set_title("AI Generated Frame (t-0.5)")
        axes[1].axis('off')
        
        axes[2].imshow(sr_img)
        axes[2].set_title("DLSS 4 Super Resolution")
        axes[2].axis('off')
        
        axes[3].imshow(gt_img)
        axes[3].set_title("Ground Truth (Real Dataset)")
        axes[3].axis('off')
        
        plt.tight_layout()
        plt.savefig(os.path.join(out_dir, f'dlss4_epoch_{epoch:03d}.png'))
        plt.close()

if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('--epochs', type=int, default=15)
    parser.add_argument('--lr', type=float, default=0.001)
    parser.add_argument('--batch-size', type=int, default=8)
    parser.add_argument('--seq-len', type=int, default=3)
    parser.add_argument('--hr-size', type=int, default=128)
    parser.add_argument('--scale', type=int, default=4)
    parser.add_argument('--res-blocks', type=int, default=8)
    parser.add_argument('--out-dir', type=str, default='outputs')
    parser.add_argument('--cpu', action='store_true')
    args = parser.parse_args()
    train_model(args)
