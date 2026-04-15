const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = 3000;

const mimeTypes = {
  '.html': 'text/html',
  '.css': 'text/css',
  '.js': 'application/javascript',
  '.json': 'application/json',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml',
};

// In-memory data store (replace with PostgreSQL + Prisma in production)
let workers = [
  { id: 1, name: 'aniket cleanner', skill: 'toilet cleanner ', city: 'I.T.S eng. college', experience: 8, rating: 4.8, reviews: 124, dailyRate: 800, available: true, phone: '9135024982', verified: true, about: 'export to clean toilet' },
  { id: 2, name: 'aditya bahuguna', skill: 'Helper', city: 'surajpur', experience: 12, rating: 4.6, reviews: 98, dailyRate: 600, available: true, phone: '9389591938', verified: true, about: 'Specialist in interior/exterior painting with 12 years experience.' },
  { id: 3, name: 'Vijay Plumber', skill: 'Plumber', city: 'Delhi', experience: 6, rating: 4.7, reviews: 87, dailyRate: 700, available: false, phone: '9876543212', verified: true, about: 'Expert in pipe fitting, leak repairs, and bathroom installations.' },
  { id: 4, name: 'Mohan Carpenter', skill: 'Carpenter', city: 'Pune', experience: 15, rating: 4.9, reviews: 201, dailyRate: 900, available: true, phone: '9876543213', verified: false, about: 'Master carpenter specializing in custom furniture and modular kitchens.' },
  { id: 5, name: 'Arjun Welder', skill: 'Welder', city: 'Hyderabad', experience: 10, rating: 4.5, reviews: 63, dailyRate: 1000, available: true, phone: '7398752531', verified: true, about: 'Certified welder for gates, grills, and industrial fabrication.' },
  { id: 6, name: 'aditya kushwaha', skill: 'painter', city: 'pari chowk', experience: 10, rating: 4.5, reviews: 63, dailyRate: 1000, available: true, phone: '7818819901', verified: true, about: 'certified by asian paints' },
  { id: 7, name: 'Dinesh mistri', skill: 'AC Technician', city: 'Chennai', experience: 7, rating: 4.7, reviews: 145, dailyRate: 850, available: true, phone: '9876543215', verified: true, about: 'Expert in AC installation, servicing, and gas refilling.' },
  
];

let jobs = [
  { id: 1, title: 'Electrician needed for villa wiring', skill: 'Electrician', city: 'Delhi', budget: 15000, duration: '5 days', description: 'Need a licensed electrician for complete house wiring of a 3BHK villa.', postedBy: 'Raj Constructions', date: '2024-01-15' },
  { id: 2, title: 'Painter for office renovation', skill: 'Painter', city: 'Mumbai', budget: 8000, duration: '3 days', description: 'Office painting work, 1200 sq ft, walls + ceiling, white color.', postedBy: 'Tech Spaces Pvt Ltd', date: '2024-01-14' },
  { id: 3, title: 'Plumber for bathroom repair', skill: 'Plumber', city: 'Bangalore', budget: 3000, duration: '1 day', description: 'Leaking pipe and bathroom fitting replacement in apartment.', postedBy: 'Home Owner', date: '2024-01-13' },
  { id: 4, title: 'Carpenter for modular kitchen', skill: 'Carpenter', city: 'Pune', budget: 45000, duration: '2 weeks', description: 'Full modular kitchen installation with 8 cabinets and countertop.', postedBy: 'Interior Solutions', date: '2024-01-12' },
];

let users = [];
let nextUserId = 1;

const server = http.createServer((req, res) => {
  const url = new URL(req.url, `http://localhost:${PORT}`);
  const pathname = url.pathname;

  // CORS headers
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    res.writeHead(200);
    res.end();
    return;
  }

  // API Routes
  if (pathname.startsWith('/api/')) {
    res.setHeader('Content-Type', 'application/json');

    // GET /api/workers
    if (pathname === '/api/workers' && req.method === 'GET') {
      let filtered = [...workers];
      const skill = url.searchParams.get('skill');
      const city = url.searchParams.get('city');
      const available = url.searchParams.get('available');
      if (skill && skill !== 'all') filtered = filtered.filter(w => w.skill.toLowerCase() === skill.toLowerCase());
      if (city && city !== 'all') filtered = filtered.filter(w => w.city.toLowerCase() === city.toLowerCase());
      if (available === 'true') filtered = filtered.filter(w => w.available);
      res.writeHead(200);
      res.end(JSON.stringify({ success: true, data: filtered, total: filtered.length }));
      return;
    }

    // GET /api/workers/:id
    if (pathname.match(/^\/api\/workers\/\d+$/) && req.method === 'GET') {
      const id = parseInt(pathname.split('/')[3]);
      const worker = workers.find(w => w.id === id);
      if (worker) {
        res.writeHead(200);
        res.end(JSON.stringify({ success: true, data: worker }));
      } else {
        res.writeHead(404);
        res.end(JSON.stringify({ success: false, message: 'Worker not found' }));
      }
      return;
    }

    // GET /api/jobs
    if (pathname === '/api/jobs' && req.method === 'GET') {
      let filtered = [...jobs];
      const skill = url.searchParams.get('skill');
      const city = url.searchParams.get('city');
      if (skill && skill !== 'all') filtered = filtered.filter(j => j.skill.toLowerCase() === skill.toLowerCase());
      if (city && city !== 'all') filtered = filtered.filter(j => j.city.toLowerCase() === city.toLowerCase());
      res.writeHead(200);
      res.end(JSON.stringify({ success: true, data: filtered, total: filtered.length }));
      return;
    }

    // POST /api/jobs
    if (pathname === '/api/jobs' && req.method === 'POST') {
      let body = '';
      req.on('data', chunk => body += chunk);
      req.on('end', () => {
        try {
          const job = JSON.parse(body);
          job.id = jobs.length + 1;
          job.date = new Date().toISOString().split('T')[0];
          jobs.push(job);
          res.writeHead(201);
          res.end(JSON.stringify({ success: true, data: job, message: 'Job posted successfully!' }));
        } catch (e) {
          res.writeHead(400);
          res.end(JSON.stringify({ success: false, message: 'Invalid data' }));
        }
      });
      return;
    }

    // POST /api/register
    if (pathname === '/api/register' && req.method === 'POST') {
      let body = '';
      req.on('data', chunk => body += chunk);
      req.on('end', () => {
        try {
          const userData = JSON.parse(body);
          if (!userData.name || !userData.email || !userData.role) {
            res.writeHead(400);
            res.end(JSON.stringify({ success: false, message: 'Name, email, and role are required' }));
            return;
          }
          if (users.find(u => u.email === userData.email)) {
            res.writeHead(409);
            res.end(JSON.stringify({ success: false, message: 'Email already registered' }));
            return;
          }
          const user = { id: nextUserId++, ...userData, createdAt: new Date().toISOString() };
          users.push(user);
          res.writeHead(201);
          res.end(JSON.stringify({ success: true, data: { id: user.id, name: user.name, email: user.email, role: user.role }, message: 'Registered successfully!' }));
        } catch (e) {
          res.writeHead(400);
          res.end(JSON.stringify({ success: false, message: 'Invalid data' }));
        }
      });
      return;
    }

    // GET /api/stats
    if (pathname === '/api/stats' && req.method === 'GET') {
      res.writeHead(200);
      res.end(JSON.stringify({
        success: true,
        data: {
          totalWorkers: workers.length,
          availableWorkers: workers.filter(w => w.available).length,
          totalJobs: jobs.length,
          totalCities: [...new Set(workers.map(w => w.city))].length,
          skills: [...new Set(workers.map(w => w.skill))],
          cities: [...new Set(workers.map(w => w.city))],
        }
      }));
      return;
    }

    res.writeHead(404);
    res.end(JSON.stringify({ success: false, message: 'API route not found' }));
    return;
  }

  // Serve HTML page for all other routes
  const htmlFile = path.join(__dirname, 'index.html');
  if (fs.existsSync(htmlFile)) {
    res.setHeader('Content-Type', 'text/html');
    res.writeHead(200);
    fs.createReadStream(htmlFile).pipe(res);
  } else {
    res.writeHead(404);
    res.end('index.html not found');
  }
});

server.listen(PORT, () => {
  console.log(`\n🚀 KaamSetu server running at http://localhost:${PORT}`);
  console.log(`📡 API endpoints:`);
  console.log(`   GET  /api/workers         - List all workers`);
  console.log(`   GET  /api/workers/:id     - Get worker by ID`);
  console.log(`   GET  /api/jobs            - List all jobs`);
  console.log(`   POST /api/jobs            - Post a new job`);
  console.log(`   POST /api/register        - Register a user`);
  console.log(`   GET  /api/stats           - Platform statistics\n`);
});