/**
 * Scalable AWS Portfolio Website - Interactive Application Logic
 * Author: Prathamesh
 */

document.addEventListener('DOMContentLoaded', () => {
  // 1. Mobile Menu Toggle
  initMobileMenu();

  // 2. Navbar Scroll Styling
  initNavbarScroll();

  // 3. Canvas Cloud Node Animation
  initCloudCanvas();

  // 4. Interactive AWS Architecture Explorer
  initArchitectureExplorer();

  // 5. Route 53 Failover Simulator
  initFailoverSimulator();

  // 6. Edge Telemetry Live Benchmark Simulator
  initTelemetrySimulator();

  // 7. Contact Form Handler (Simulating API Gateway + Lambda)
  initContactForm();
});

/* ==========================================================================
   1. Mobile Menu & Navbar Scroll
   ========================================================================== */
function initMobileMenu() {
  const toggleBtn = document.getElementById('mobile-toggle');
  const navLinks = document.getElementById('nav-links');

  if (toggleBtn && navLinks) {
    toggleBtn.addEventListener('click', () => {
      navLinks.classList.toggle('active');
      const icon = toggleBtn.querySelector('i');
      if (icon) {
        icon.classList.toggle('fa-bars');
        icon.classList.toggle('fa-xmark');
      }
    });

    // Close menu when clicking links
    document.querySelectorAll('.nav-link').forEach(link => {
      link.addEventListener('click', () => {
        navLinks.classList.remove('active');
        const icon = toggleBtn.querySelector('i');
        if (icon) {
          icon.classList.add('fa-bars');
          icon.classList.remove('fa-xmark');
        }
      });
    });
  }
}

function initNavbarScroll() {
  const navbar = document.getElementById('navbar');
  window.addEventListener('scroll', () => {
    if (window.scrollY > 50) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  });
}

/* ==========================================================================
   2. Canvas Cloud Particle Background
   ========================================================================== */
function initCloudCanvas() {
  const canvas = document.getElementById('cloud-canvas');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  let width, height;
  let particles = [];

  function resize() {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
  }

  window.addEventListener('resize', resize);
  resize();

  class Particle {
    constructor() {
      this.x = Math.random() * width;
      this.y = Math.random() * height;
      this.vx = (Math.random() - 0.5) * 0.4;
      this.vy = (Math.random() - 0.5) * 0.4;
      this.radius = Math.random() * 2 + 1;
      this.color = Math.random() > 0.5 ? '#00F2FE' : '#FF9900';
    }

    update() {
      this.x += this.vx;
      this.y += this.vy;

      if (this.x < 0 || this.x > width) this.vx *= -1;
      if (this.y < 0 || this.y > height) this.vy *= -1;
    }

    draw() {
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
      ctx.fillStyle = this.color;
      ctx.globalAlpha = 0.4;
      ctx.fill();
    }
  }

  // Create 45 particles
  for (let i = 0; i < 45; i++) {
    particles.push(new Particle());
  }

  function animate() {
    ctx.clearRect(0, 0, width, height);

    // Connect nearby nodes
    for (let i = 0; i < particles.length; i++) {
      particles[i].update();
      particles[i].draw();

      for (let j = i + 1; j < particles.length; j++) {
        const dx = particles[i].x - particles[j].x;
        const dy = particles[i].y - particles[j].y;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist < 130) {
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.strokeStyle = '#00F2FE';
          ctx.globalAlpha = (1 - dist / 130) * 0.15;
          ctx.lineWidth = 0.8;
          ctx.stroke();
        }
      }
    }
    requestAnimationFrame(animate);
  }

  animate();
}

/* ==========================================================================
   3. Architecture Interactive Explorer
   ========================================================================== */
const componentData = {
  user: {
    title: '<i class="fa-solid fa-user-astronaut text-cyan"></i> Global Users & Clients',
    type: 'Traffic Ingress',
    body: `
      <p>Users initiate encrypted <strong>HTTPS / TLS 1.3</strong> connections to the custom domain managed in Route 53.</p>
      <div class="spec-grid">
        <div class="spec-item"><strong>Protocol:</strong> HTTPS (Port 443) / IPv4 & IPv6 Dual-Stack</div>
        <div class="spec-item"><strong>Security:</strong> HSTS Preload & TLS 1.3 Strict Cipher Suites</div>
        <div class="spec-item"><strong>DNS Query:</strong> Routed via Route 53 Anycast Name Servers</div>
        <div class="spec-item"><strong>Latency:</strong> Instant DNS resolution with 60s TTL</div>
      </div>
    `
  },
  route53: {
    title: '<i class="fa-solid fa-network-wired text-orange"></i> AWS Route 53 DNS & Health Checks',
    type: 'Global Managed DNS',
    body: `
      <p>Route 53 routes incoming traffic to the primary CloudFront distribution. Active health checks evaluate target endpoint availability every 30 seconds.</p>
      <div class="spec-grid">
        <div class="spec-item"><strong>Routing Policy:</strong> Failover Routing (Primary vs Secondary)</div>
        <div class="spec-item"><strong>Health Check:</strong> HTTP 200 OK probe interval 30s</div>
        <div class="spec-item"><strong>Failover Threshold:</strong> 3 consecutive failed probes</div>
        <div class="spec-item"><strong>Latency:</strong> Zero downtime automated DNS failover</div>
      </div>
    `
  },
  cloudfront: {
    title: '<i class="fa-solid fa-bolt text-cyan"></i> AWS CloudFront CDN Distribution & OAC',
    type: 'Global CDN & Security Edge',
    body: `
      <p>CloudFront caches static assets across 600+ edge locations worldwide. Origin Access Control (OAC) authenticates all S3 requests using SigV4 signed headers.</p>
      <div class="spec-grid">
        <div class="spec-item"><strong>Origin Access:</strong> SigV4 Origin Access Control (OAC)</div>
        <div class="spec-item"><strong>Price Class:</strong> PriceClass_100 (NA & EU Optimization)</div>
        <div class="spec-item"><strong>Compressions:</strong> Gzip & Brotli enabled automatically</div>
        <div class="spec-item"><strong>Default Root Object:</strong> <code>index.html</code> (Custom 404 handler)</div>
      </div>
    `
  },
  s3: {
    title: '<i class="fa-solid fa-database text-yellow"></i> AWS S3 Primary Origin (Versioning Enabled)',
    type: 'Object Storage Origin',
    body: `
      <p>The main website files reside in a private S3 bucket with <strong>Versioning Enabled</strong> to prevent accidental overrides and ensure instant rollback capabilities.</p>
      <div class="spec-grid">
        <div class="spec-item"><strong>Versioning:</strong> Enabled (Rollback protection)</div>
        <div class="spec-item"><strong>Bucket Policy:</strong> Restricted to <code>cloudfront.amazonaws.com</code></div>
        <div class="spec-item"><strong>Public Access:</strong> 100% Blocked (No direct public HTTP)</div>
        <div class="spec-item"><strong>Encryption:</strong> Server-Side SSE-S3 (AES-256)</div>
      </div>
    `
  },
  s3dr: {
    title: '<i class="fa-solid fa-shield-heart text-red"></i> AWS S3 Secondary DR Storage (Failover Region)',
    type: 'Disaster Recovery Origin',
    body: `
      <p>In the event of a primary region AWS outage, Route 53 automatically fails over to this secondary S3 bucket serving a static maintenance / DR fallback site.</p>
      <div class="spec-grid">
        <div class="spec-item"><strong>Region:</strong> AWS eu-west-1 (Secondary Region)</div>
        <div class="spec-item"><strong>Replication:</strong> Cross-Region Replication (CRR)</div>
        <div class="spec-item"><strong>Failover Mode:</strong> Route 53 Secondary Alias Record</div>
        <div class="spec-item"><strong>Target SLA:</strong> 99.999% Service Continuity</div>
      </div>
    `
  }
};

function initArchitectureExplorer() {
  const nodes = document.querySelectorAll('.arch-node');
  const detailTitle = document.getElementById('detail-title');
  const detailType = document.getElementById('detail-type');
  const detailBody = document.getElementById('detail-body');

  nodes.forEach(node => {
    node.addEventListener('click', () => {
      const compKey = node.getAttribute('data-component');
      if (componentData[compKey]) {
        nodes.forEach(n => n.classList.remove('active-node'));
        node.classList.add('active-node');

        const data = componentData[compKey];
        detailTitle.innerHTML = data.title;
        detailType.textContent = data.type;
        detailBody.innerHTML = data.body;
      }
    });
  });
}

/* ==========================================================================
   4. Route 53 Failover Simulator
   ========================================================================== */
function initFailoverSimulator() {
  const toggleBtn = document.getElementById('toggle-failover-btn');
  const statusOutput = document.getElementById('sim-status-output');

  let isOutageSimulated = false;

  if (toggleBtn && statusOutput) {
    toggleBtn.addEventListener('click', () => {
      isOutageSimulated = !isOutageSimulated;

      if (isOutageSimulated) {
        toggleBtn.innerHTML = '<i class="fa-solid fa-rotate-left"></i> Restore Primary Region';
        toggleBtn.classList.remove('btn-outline');
        toggleBtn.classList.add('btn-primary');

        statusOutput.style.borderLeftColor = 'var(--red-alert)';
        statusOutput.style.color = 'var(--red-alert)';
        statusOutput.innerHTML = `
          <i class="fa-solid fa-triangle-exclamation"></i> <strong>ALERT:</strong> Primary Region us-east-1 Outage Detected!<br>
          <span style="color: var(--green-health);"><i class="fa-solid fa-arrow-right-arrow-left"></i> Route 53 Failover Triggered: Traffic rerouted to Secondary DR S3 Origin (eu-west-1). Website remains 100% online!</span>
        `;
      } else {
        toggleBtn.innerHTML = '<i class="fa-solid fa-rotate"></i> Simulate Primary Region Outage';
        toggleBtn.classList.remove('btn-primary');
        toggleBtn.classList.add('btn-outline');

        statusOutput.style.borderLeftColor = 'var(--cyan-accent)';
        statusOutput.style.color = 'var(--cyan-accent)';
        statusOutput.innerHTML = `
          <i class="fa-solid fa-circle-info"></i> Primary Region: AWS us-east-1 Active & Healthy (Route 53 Primary).
        `;
      }
    });
  }
}

/* ==========================================================================
   5. Telemetry Benchmark Simulator
   ========================================================================== */
function initTelemetrySimulator() {
  const refreshBtn = document.getElementById('refresh-telemetry-btn');
  const latencyCounter = document.getElementById('latency-counter');

  if (refreshBtn) {
    refreshBtn.addEventListener('click', () => {
      refreshBtn.disabled = true;
      refreshBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Testing Edge Latencies...';

      setTimeout(() => {
        const regions = [
          { name: 'us-east-1', loc: 'Northern Virginia, USA', base: 12 },
          { name: 'eu-west-1', loc: 'Dublin, Ireland', base: 20 },
          { name: 'ap-south-1', loc: 'Mumbai, India', base: 17 },
          { name: 'ap-northeast-1', loc: 'Tokyo, Japan', base: 28 },
          { name: 'sa-east-1', loc: 'São Paulo, Brazil', base: 42 }
        ];

        const tbody = document.getElementById('telemetry-tbody');
        if (tbody) {
          tbody.innerHTML = '';
          regions.forEach(r => {
            const jitter = Math.floor(Math.random() * 6) - 3;
            const finalLat = Math.max(10, r.base + jitter);
            tbody.innerHTML += `
              <tr>
                <td>${r.name}</td>
                <td>${r.loc}</td>
                <td><span class="lat-val text-green">${finalLat} ms</span></td>
                <td><span class="badge badge-sm badge-success">Hit</span></td>
              </tr>
            `;
          });
        }

        if (latencyCounter) {
          const newAvg = Math.floor(Math.random() * 5) + 16;
          latencyCounter.textContent = `${newAvg} ms`;
        }

        refreshBtn.disabled = false;
        refreshBtn.innerHTML = '<i class="fa-solid fa-arrows-rotate"></i> Refresh Edge Ping Tests';
      }, 750);
    });
  }
}

/* ==========================================================================
   6. Contact Form Simulation (AWS API Gateway + Lambda Handler)
   ========================================================================== */
function initContactForm() {
  const form = document.getElementById('contact-form');
  const feedback = document.getElementById('form-feedback');

  if (form && feedback) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();

      const name = document.getElementById('name').value;
      const submitBtn = form.querySelector('button[type="submit"]');

      submitBtn.disabled = true;
      submitBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Invoking AWS Lambda via API Gateway...';

      setTimeout(() => {
        feedback.innerHTML = `
          <div class="badge badge-success" style="padding: 0.75rem; width: 100%; font-size: 0.9rem;">
            <i class="fa-solid fa-circle-check"></i> Thank you ${name}! Message routed through AWS API Gateway to AWS Lambda & SNS Topic successfully.
          </div>
        `;
        form.reset();
        submitBtn.disabled = false;
        submitBtn.innerHTML = '<i class="fa-solid fa-paper-plane"></i> Send via AWS API Gateway Handler';
      }, 1200);
    });
  }
}
