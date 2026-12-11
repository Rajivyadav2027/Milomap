const express = require('express');
const crypto = require('crypto');
const path = require('path');

const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

const shares = {};

app.post('/api/share', (req, res) => {
  const { homeLat, homeLng } = req.body;
  const id = crypto.randomBytes(6).toString('hex');
  shares[id] = {
    home: { lat: homeLat, lng: homeLng },
    pos: null,
    updated: null,
    expires: Date.now() + 3 * 60 * 60 * 1000
  };
  res.json({ id });
});

app.post('/api/share/:id/update', (req, res) => {
  const s = shares[req.params.id];
  if (!s) return res.status(404).json({ error: 'नहीं मिला' });
  s.pos = { lat: req.body.lat, lng: req.body.lng };
  s.updated = Date.now();
  res.json({ ok: true });
});

app.get('/api/share/:id', (req, res) => {
  const s = shares[req.params.id];
  if (!s || s.expires < Date.now()) {
    return res.status(404).json({ error: 'लिंक ख़त्म हो गया' });
  }
  res.json({ home: s.home, pos: s.pos, updated: s.updated });
});

app.post('/api/share/:id/stop', (req, res) => {
  delete shares[req.params.id];
  res.json({ ok: true });
});

app.get('/t/:id', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'track.html'));
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log('चालू: ' + PORT));
