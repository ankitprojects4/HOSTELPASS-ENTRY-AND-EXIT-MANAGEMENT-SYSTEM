import express from 'express';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(express.json({ limit: '10mb' }));

// Permissive CORS to support all mobile browser clients, webviews, and testing
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept, Authorization');
  if (req.method === 'OPTIONS') {
    return res.sendStatus(200);
  }
  next();
});

const DATA_DIR = path.resolve(process.cwd(), 'data');
const DATA_FILE = path.join(DATA_DIR, 'hostel-data.json');
const PASSES_FILE = path.join(DATA_DIR, 'hostel-passes.json');

if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

let serverState: any = null;
let lastVersion = Date.now();

// Load persisted data if available on startup
function loadStateFromDisk() {
  try {
    if (fs.existsSync(DATA_FILE)) {
      const raw = fs.readFileSync(DATA_FILE, 'utf-8');
      const parsed = JSON.parse(raw);
      if (parsed && parsed.data) {
        serverState = parsed.data;
        lastVersion = parsed.version || Date.now();
        console.log(`Loaded persisted hostel database. Last version: ${lastVersion}`);
      }
    }
  } catch (err) {
    console.error('Failed to read data file from disk:', err);
  }

  // Load dedicated passes backup ledger if available
  try {
    if (fs.existsSync(PASSES_FILE)) {
      const rawPasses = fs.readFileSync(PASSES_FILE, 'utf-8');
      const savedPasses = JSON.parse(rawPasses);
      if (Array.isArray(savedPasses) && savedPasses.length > 0 && serverState && Array.isArray(serverState.students)) {
        savedPasses.forEach((p: any) => {
          if (!p || !p.id) return;
          const stu = serverState.students.find((s: any) => String(s.id) === String(p.studentId));
          if (stu) {
            if (!stu.gatePasses) stu.gatePasses = [];
            const exists = stu.gatePasses.find((ep: any) => ep.id === p.id);
            if (!exists) {
              stu.gatePasses.unshift(p);
            }
          }
        });
        console.log(`Recovered and verified ${savedPasses.length} gate pass(es) from dedicated ledger.`);
      }
    }
  } catch (err) {
    console.error('Failed to read passes backup ledger from disk:', err);
  }
}

loadStateFromDisk();

function persistStateToDisk() {
  try {
    if (!serverState) return;

    fs.writeFileSync(
      DATA_FILE,
      JSON.stringify({ version: lastVersion, data: serverState }, null, 2),
      'utf-8'
    );

    // Also persist all passes into the dedicated passes ledger
    if (Array.isArray(serverState.students)) {
      const allPasses: any[] = [];
      serverState.students.forEach((s: any) => {
        (s.gatePasses || []).forEach((p: any) => {
          allPasses.push({
            ...p,
            studentId: s.id,
            studentName: s.name,
            hostel: s.hostel,
            room: s.room
          });
        });
      });
      fs.writeFileSync(PASSES_FILE, JSON.stringify(allPasses, null, 2), 'utf-8');
    }
  } catch (err) {
    console.error('Failed to write hostel database to disk:', err);
  }
}

/**
 * Robust cross-device state merger:
 * Combines student passes, approvals, and penalties from all sessions.
 * CRITICAL: Never drops any pass that exists in either current or incoming state.
 */
function mergeServerWithClient(current: any, incoming: any) {
  if (!current) return incoming;
  if (!incoming || !incoming.students) return current;

  const merged = { ...current };

  // Always keep valid admin & security records
  merged.admin = incoming.admin || current.admin;
  merged.security = incoming.security || current.security;

  // Merge students
  if (Array.isArray(incoming.students)) {
    const studentMap = new Map();
    (current.students || []).forEach((s: any) => studentMap.set(String(s.id), { ...s }));

    incoming.students.forEach((incS: any) => {
      const curS = studentMap.get(String(incS.id));
      if (!curS) {
        studentMap.set(String(incS.id), { ...incS });
        return;
      }

      // Merge gatePasses: Union of both sets, preserving all passes
      const passMap = new Map();
      (curS.gatePasses || []).forEach((p: any) => passMap.set(p.id, { ...p }));

      (incS.gatePasses || []).forEach((incP: any) => {
        const curP = passMap.get(incP.id);
        if (!curP) {
          // New pass submitted on client
          passMap.set(incP.id, { ...incP });
        } else {
          const mergedLogs = Array.from(new Set([
            ...(curP.gateLogs || []),
            ...(incP.gateLogs || [])
          ]));

          let finalStatus = incP.status || curP.status;
          // Protect active reviews against stale unreviewed pending pushes
          if (curP.status !== 'Pending' && incP.status === 'Pending' && !incP.reviewedAt && curP.reviewedAt) {
            finalStatus = curP.status;
          }

          passMap.set(incP.id, {
            ...curP,
            ...incP,
            status: finalStatus,
            gateLogs: mergedLogs
          });
        }
      });

      // Merge penalties
      const penMap = new Map();
      (curS.penalties || []).forEach((pen: any) => penMap.set(pen.id, { ...pen }));
      (incS.penalties || []).forEach((incPen: any) => {
        const curPen = penMap.get(incPen.id);
        if (!curPen) {
          penMap.set(incPen.id, { ...incPen });
        } else {
          // If marked paid on either side, keep paid
          if (incPen.paid || curPen.paid || incPen.status === 'Paid' || curPen.status === 'Paid') {
            penMap.set(incPen.id, { ...curPen, ...incPen, paid: true, status: 'Paid' });
          } else {
            penMap.set(incPen.id, { ...curPen, ...incPen });
          }
        }
      });

      studentMap.set(String(incS.id), {
        ...curS,
        ...incS,
        gatePasses: Array.from(passMap.values()),
        penalties: Array.from(penMap.values())
      });
    });

    merged.students = Array.from(studentMap.values());
  }

  return merged;
}

// -------------------------------------------------------------
// Real-time Cloud Sync API Endpoints
// -------------------------------------------------------------

// Health check endpoint
app.get('/api/health', (_req, res) => {
  res.json({
    status: 'online',
    timestamp: Date.now(),
    hasData: !!serverState,
    version: lastVersion
  });
});

// Fetch current cloud data state & version
app.get('/api/sync', (req, res) => {
  const clientVersion = Number(req.query.version) || 0;
  
  res.json({
    version: lastVersion,
    changed: clientVersion !== lastVersion,
    data: serverState
  });
});

// Post client updates (from Student, Warden, or Security phone)
app.post('/api/sync', (req, res) => {
  try {
    const payload = req.body;
    const clientData = payload.data || payload;

    if (!clientData || !Array.isArray(clientData.students)) {
      return res.status(400).json({ error: 'Invalid data format. Expected appData with students.' });
    }

    serverState = mergeServerWithClient(serverState, clientData);
    lastVersion = Date.now();
    persistStateToDisk();

    res.json({
      success: true,
      version: lastVersion,
      data: serverState
    });
  } catch (err: any) {
    console.error('Sync error:', err);
    res.status(500).json({ error: err.message || 'Internal sync failure' });
  }
});

// Dedicated endpoint to fetch all stored passes
app.get('/api/passes', (_req, res) => {
  const allPasses: any[] = [];
  if (serverState && Array.isArray(serverState.students)) {
    serverState.students.forEach((s: any) => {
      (s.gatePasses || []).forEach((p: any) => {
        allPasses.push({
          ...p,
          studentId: s.id,
          studentName: s.name,
          hostel: s.hostel,
          room: s.room
        });
      });
    });
  }
  res.json({ passes: allPasses, version: lastVersion });
});

// Dedicated direct pass upsert endpoint
app.post('/api/passes', (req, res) => {
  try {
    const { pass, passes, studentId } = req.body;
    const incomingList = passes || (pass ? [pass] : []);

    if (!Array.isArray(incomingList) || incomingList.length === 0) {
      return res.status(400).json({ error: 'No passes provided.' });
    }

    if (!serverState || !Array.isArray(serverState.students)) {
      return res.status(500).json({ error: 'Server database not initialized.' });
    }

    incomingList.forEach((incomingPass: any) => {
      const targetStuId = String(incomingPass.studentId || studentId || '');
      const student = serverState.students.find((s: any) => String(s.id) === targetStuId);
      if (student) {
        if (!student.gatePasses) student.gatePasses = [];
        const existingIdx = student.gatePasses.findIndex((p: any) => p.id === incomingPass.id);
        if (existingIdx >= 0) {
          student.gatePasses[existingIdx] = { ...student.gatePasses[existingIdx], ...incomingPass };
        } else {
          student.gatePasses.unshift(incomingPass);
        }
      }
    });

    lastVersion = Date.now();
    persistStateToDisk();

    res.json({ success: true, version: lastVersion });
  } catch (err: any) {
    console.error('Passes upsert error:', err);
    res.status(500).json({ error: err.message || 'Failed to save pass' });
  }
});

// Hard reset data endpoint (if user clicks "Reset System Data")
app.post('/api/reset', (_req, res) => {
  serverState = null;
  lastVersion = Date.now();
  try {
    if (fs.existsSync(DATA_FILE)) {
      fs.unlinkSync(DATA_FILE);
    }
    if (fs.existsSync(PASSES_FILE)) {
      fs.unlinkSync(PASSES_FILE);
    }
  } catch (e) {}
  res.json({ success: true, version: lastVersion });
});

// -------------------------------------------------------------
// Vite Dev Server / Static Production Server Setup
// -------------------------------------------------------------

async function bootstrap() {
  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        host: '0.0.0.0',
        port: PORT,
        hmr: false
      },
      appType: 'spa'
    });

    app.use(vite.middlewares);
    console.log('Vite middleware mounted in development mode (HMR WebSocket disabled)');
  } else {
    const distPath = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
    console.log(`Static assets served from ${distPath}`);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Smart Hostel Server listening on http://0.0.0.0:${PORT} [${isProd ? 'production' : 'development'}]`);
  });
}

bootstrap().catch(err => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
