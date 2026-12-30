# AWS EC2 Full-Stack Deployment Guide (FastAPI + Vite + Nginx)

A concise, reusable playbook detailing every command, configuration file, and troubleshooting step used to deploy `ResumeScreener` on an Ubuntu EC2 `t3.micro` instance.

## 1. Low-Level Deployment Roadmap

Use this sequence to deploy any full-stack web application on a fresh Ubuntu server:

1. **Connect via SSH** — Securely log into the remote server using a `.pem` private key.

2. **Prepare the OS & Tools** — Update system packages and install core utilities (`git`, `nginx`, `curl`).

3. **Add Swap Memory** — Allocate virtual RAM on disk so small instances (`1 GiB` RAM) do not crash during builds.

4. **Clone the Repository** — Pull application source code from GitHub to `/home/ubuntu/`.

5. **Deploy the Backend (`systemd`)** — Install dependencies, configure `.env`, and register the backend as a background service listening strictly on `127.0.0.1:8000`.

6. **Build the Frontend (Static Assets)** — Point the frontend API URL to a relative path (`/api`), install Node packages, and compile production assets into `dist/`.

7. **Configure Reverse Proxy (`Nginx`)** — Listen on port `80`, serve `dist/` directly, and proxy `/api/` requests internally to `127.0.0.1:8000`.

8. **Fix Permissions & Verify** — Ensure Nginx (`www-data`) can traverse `/home/ubuntu/` and read `dist/`, then test end-to-end.

9. **Close the SSH Session** — Disconnect safely while background services keep the app live.

```
[ Browser ] --(HTTP :80)--> [ Nginx ] --(Static files)--> /home/ubuntu/.../frontend/dist
                                |
                                +--(/api/*)--> http://127.0.0.1:8000 [ FastAPI / systemd ]

```

## 2. Step-by-Step Guide & Command Breakdown

### Step 1: Connect to EC2 via SSH (on your Mac)

```
mkdir -p ~/.ssh
mv ~/Downloads/your-key-name.pem ~/.ssh/
chmod 400 ~/.ssh/your-key-name.pem
ssh -i ~/.ssh/your-key-name.pem ubuntu@YOUR_PUBLIC_IP

```

| Command | What it does | 
| ----- | ----- | 
| `mkdir -p ~/.ssh` | Creates the hidden `.ssh` folder in your home directory; `-p` prevents errors if it already exists. | 
| `mv ~/Downloads/... ~/.ssh/` | Moves the `.pem` key out of `Downloads` for safekeeping. | 
| `chmod 400 ...` | Sets permissions to **owner read-only** (`4`=read, `0`=none). SSH rejects keys that are readable by others. | 
| `ssh -i <key> ubuntu@<ip>` | Opens an encrypted shell session on the EC2 server (`-i` specifies the identity/key file; `ubuntu` is the default AWS Ubuntu user). | 

### Step 2: Update Ubuntu & Install Base Tools

```
sudo apt update && sudo apt upgrade -y
sudo apt install -y git nginx curl

```

* **`sudo`**: Runs the command with administrator (root) privileges.

* **`apt update && apt upgrade -y`**: Refreshes the package index and installs updates (`-y` auto-confirms prompts).

* **`git nginx curl`**: Installs Git (version control), Nginx (web server/reverse proxy), and cURL (command-line HTTP client).

### Step 3: Clone the Repository

```
git clone https://github.com/swarnim2016/Resume_Screener.git
cd ResumeScreener
ls

```

Downloads your project into `/home/ubuntu/ResumeScreener/` (verify the exact folder name with `ls`).

### Step 4: Add a 2 GB Swap File (Prevents Out-of-Memory Crashes)

```
sudo fallocate -l 2G /swapfile
sudo chmod 600 /swapfile
sudo mkswap /swapfile
sudo swapon /swapfile
echo '/swapfile none swap sw 0 0' | sudo tee -a /etc/fstab
free -h

```

| Command | What it does | 
| ----- | ----- | 
| `fallocate -l 2G /swapfile` | Instantly reserves a 2 GB file on disk (`/`) to act as overflow RAM. | 
| `chmod 600 /swapfile` | Restricts read/write access to `root` only (required for swap security). | 
| `mkswap /swapfile` | Formats the file as Linux swap space. | 
| `swapon /swapfile` | Activates the swap file immediately. | 
| `echo ... | sudo tee -a /etc/fstab` | Appends the swap entry to `/etc/fstab` so it re-enables automatically after a reboot. | 
| `free -h` | Displays RAM and swap usage in human-readable units (verify `2.0Gi` under **Swap**). | 

### Step 5: Set Up the FastAPI Backend (`uv`)

```
curl -LsSf https://astral.sh/uv/install.sh | sh
source ~/.bashrc
uv --version
cd ~/ResumeScreener/backend
uv sync
nano .env

```

* **`curl -LsSf <url> | sh`**: Downloads Astral's official installer script (`-L` follow redirects, `-s` silent, `-S` show errors, `-f` fail cleanly on HTTP errors) and pipes (`|`) it to `sh` to install `uv` globally in `~/.local/bin`. *(Note: Installing `uv` from any folder works identically; it does not clutter your repo.)*

* **`source ~/.bashrc`**: Reloads your shell configuration so the terminal immediately recognizes the `uv` command.

* **`uv sync`**: Reads `pyproject.toml` / `uv.lock`, creates `.venv/` inside `backend/`, and installs all Python dependencies.

* **`nano .env`**: Creates your backend environment file (e.g., API keys). Save & exit in `nano`: **`Ctrl + O`**, **`Enter`**, **`Ctrl + X`**.

#### Manual Verification Test

```
uv run fastapi run app/main.py --host 127.0.0.1 --port 8000

```

* **`--host 127.0.0.1`**: Binds FastAPI strictly to **localhost** so only Nginx (on the same machine) can reach it—keeping the backend hidden from the public internet.

* **`--port 8000`**: Explicitly matches the port configured in Nginx's `proxy_pass`.

* Press **`Ctrl + C`** to stop the test once verified.

### Step 6: Run FastAPI Permanently with `systemd`

Find the exact path to `uv`:

```
which uv
# Output: /home/ubuntu/.local/bin/uv

```

Create the service file:

```
sudo nano /etc/systemd/system/ResumeScreener.service

```

#### Config File: `/etc/systemd/system/ResumeScreener.service`

```
[Unit]
Description=ResumeScreener FastAPI Backend
After=network.target

[Service]
User=ubuntu
WorkingDirectory=/home/ubuntu/ResumeScreener/backend
ExecStart=/home/ubuntu/.local/bin/uv run fastapi run app/main.py --host 127.0.0.1 --port 8000
Restart=always
RestartSec=3

[Install]
WantedBy=multi-user.target

```

| Directive | Meaning | 
| ----- | ----- | 
| `[Unit]` / `After=network.target` | Names the service and waits until networking is ready before starting. | 
| `User=ubuntu` | Runs the app as the non-root `ubuntu` user. | 
| `WorkingDirectory=` | Exact path where `uv` and `app/main.py` live (must be case-accurate). | 
| `ExecStart=` | Full binary path to `uv` and the exact production startup command. | 
| `Restart=always` / `RestartSec=3` | Automatically restarts the backend 3 seconds after any crash. | 
| `WantedBy=multi-user.target` | Enables automatic startup when the server boots. | 

#### Enable & Start the Service

```
sudo systemctl daemon-reload
sudo systemctl enable ResumeScreener
sudo systemctl start ResumeScreener
sudo systemctl status ResumeScreener --no-pager

```

* **`daemon-reload`**: Tells `systemd` to re-read modified `.service` files.

* **`enable`**: Configures the service to launch automatically on server reboot.

* **`start`**: Starts the service immediately in the background.

* **`status --no-pager`**: Displays health and recent logs without trapping the terminal in a scrollable pager. (If you omit `--no-pager`, press **`q`** to exit.)

### Step 7: Build the Vite Frontend

```
sudo apt install -y nodejs npm
cd ~/ResumeScreener/frontend
npm install
grep -rn "import.meta.env" src/
nano .env

```

Add the relative API base URL to `frontend/.env` so the browser sends requests to Nginx on the same origin (avoiding CORS errors and hardcoded IPs):

```
VITE_API_BASE_URL=/api

```

Build the production bundle (Vite bakes `.env` values into JS files **at build time**, so rebuild after any `.env` edit):

```
npm run build
ls dist

```

*Verification:* `dist/` contains `index.html` and `assets/`.

### Step 8: Configure Nginx as a Reverse Proxy

Create the site configuration file:

```
sudo nano /etc/nginx/sites-available/ResumeScreener

```

#### Config File: `/etc/nginx/sites-available/ResumeScreener`

```
server {
    listen 80;
    server_name _;

    root /home/ubuntu/ResumeScreener/frontend/dist;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }

    location /api/ {
        proxy_pass http://127.0.0.1:8000/;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}

```

| Directive | Meaning | 
| ----- | ----- | 
| `listen 80; server_name _;` | Accepts HTTP traffic on port `80` for any IP or hostname. | 
| `root ...; index index.html;` | Points Nginx to the compiled Vite static files. | 
| `try_files $uri $uri/ /index.html;` | Serves matching files directly, or falls back to `index.html` for React/SPA client-side routing. | 
| `proxy_pass http://127.0.0.1:8000/;` | Forwards `/api/*` requests to FastAPI. The **trailing slash** strips `/api` (e.g., `/api/screen` → `/screen`). Omit the trailing slash if your FastAPI routes already start with `/api`. | 
| `proxy_set_header ...` | Passes the visitor's real IP, host, and protocol (`http`/`https`) to FastAPI. | 

#### Enable Site, Test & Restart Nginx

```
sudo ln -s /etc/nginx/sites-available/ResumeScreener /etc/nginx/sites-enabled/
sudo rm -f /etc/nginx/sites-enabled/default
sudo nginx -t
sudo systemctl restart nginx

```

* **`ln -s`**: Creates a symbolic link (shortcut) from `sites-available` to `sites-enabled` to activate the site.

* **`rm -f .../default`**: Removes the default "Welcome to Nginx" site.

* **`nginx -t`**: Checks syntax before restarting so you don't crash a live server.

### Step 9: Grant Nginx Folder Permissions

```
chmod 755 /home/ubuntu
chmod -R 755 /home/ubuntu/ResumeScreener/frontend/dist

```

Nginx runs as the `www-data` user. Setting `755` (`rwxr-xr-x`) on `/home/ubuntu` and recursively (`-R`) on `dist/` allows Nginx to traverse into your home directory and read the built frontend files without granting write access.

### Step 10: Safely Close the SSH Connection

```
exit

```

*(Or press **`Ctrl + D`**.)*

* Your terminal prints `Connection to <YOUR_PUBLIC_IP> closed.` and returns to your local Mac prompt.
* Because **FastAPI** (`systemd`) and **Nginx** run as background system services, closing SSH does **not** stop your website—it remains live.

## 3. Problems Faced & Exact Fixes

| Issue / Error | Root Cause | Fix | 
| ----- | ----- | ----- | 
| **`status=200/CHDIR`** in `systemd` | Incorrect path/casing in `WorkingDirectory=` inside `ResumeScreener.service`. | Updated `WorkingDirectory=/home/ubuntu/ResumeScreener/backend`, ran `sudo systemctl daemon-reload`, and restarted the service. | 
| **Stuck in terminal (`lines 1-8/8 (END)`)** | `systemctl status` opens output in a read-only pager (`less`). | Press **`q`** to quit, or append `--no-pager` to future status commands. | 
| **`open() "/etc/nginx/sites-enabled/resumescreener" failed (2: No such file or directory)`** | Linux is case-sensitive. A broken lowercase symlink (`resumescreener`) pointed to a non-existent file while the real file was `ResumeScreener`. | Deleted the broken symlink with `sudo rm -f /etc/nginx/sites-enabled/resumescreener` and kept only `ResumeScreener`. | 
| **`500 Internal Server Error` in browser** | Nginx (`www-data`) lacked execute/read permissions on `/home/ubuntu/` and `dist/`, causing `try_files` to loop internally. | Ran `chmod 755 /home/ubuntu` and `chmod -R 755 /home/ubuntu/ResumeScreener/frontend/dist`. (Always inspect `sudo tail -n 20 /var/log/nginx/error.log` for exact errors.) | 

## 4. Quick Maintenance Cheat Sheet

* **Reconnect via SSH:** `ssh -i ~/.ssh/your-key-name.pem ubuntu@YOUR_PUBLIC_IP`

* **Disconnect from SSH:** `exit` (or `Ctrl + D`)

* **Update code from GitHub:** `git pull` inside `~/ResumeScreener`

* **Apply backend changes:** `sudo systemctl restart ResumeScreener`

* **View live backend logs:** `sudo journalctl -u ResumeScreener -f`

* **Apply frontend changes:** `cd ~/ResumeScreener/frontend && npm run build && chmod -R 755 dist`

* **Check Nginx errors:** `sudo tail -n 20 /var/log/nginx/error.log`

* **Add HTTPS later:** Point a domain (e.g., DuckDNS or custom domain) to your EC2 IP, open port `443` in AWS Security Groups, update `server_name` in Nginx, and run `sudo certbot --nginx -d your-domain.com`.