const express = require('express');

const app = express();

app.use(express.json());

// Liste des événements
let events = [
  {
    id: 1,
    title: 'Workshop Angular',
    description: 'Formation Angular',
    date: '2026-12-10',
    category: 'Informatique',
    venue: 'ISET',
    capacity: 50,
  },
  {
    id: 2,
    title: 'Hackathon 2026',
    description: 'Competition de programmation',
    date: '2026-12-15',
    category: 'Technologie',
    venue: 'ISET',
    capacity: 100,
  },
];

// GET : afficher tous les événements
app.get('/events', (req, res) => {
  res.json(events);
});

// GET : rechercher un événement par mot-clé
app.get('/events/search', (req, res) => {
  const keyword = req.query.keyword?.toLowerCase() || '';

  const results = events.filter(
    (event) =>
      event.title.toLowerCase().includes(keyword) ||
      event.description.toLowerCase().includes(keyword) ||
      event.category.toLowerCase().includes(keyword),
  );

  res.json(results);
});

// GET : filtrer les événements par date et catégorie
app.get('/events/filter', (req, res) => {
  const { date, category } = req.query;

  let results = events;

  if (date) {
    results = results.filter((event) => event.date === date);
  }

  if (category) {
    results = results.filter((event) => event.category.toLowerCase() === category.toLowerCase());
  }

  res.json(results);
});

// POST : ajouter un événement
app.post('/events', (req, res) => {
  // Validation de la capacité
  if (!Number.isInteger(req.body.capacity) || req.body.capacity <= 0) {
    return res.status(400).json({
      message: 'La capacité doit être supérieure à zéro',
    });
  }

  const newEvent = {
    id: events.length + 1,
    title: req.body.title,
    description: req.body.description,
    date: req.body.date,
    category: req.body.category,
    venue: req.body.venue,
    capacity: req.body.capacity,
  };

  events.push(newEvent);

  res.status(201).json(newEvent);
});

// PUT : modifier un événement
app.put('/events/:id', (req, res) => {
  const id = parseInt(req.params.id);

  const event = events.find((e) => e.id === id);

  if (!event) {
    return res.status(404).json({
      message: 'Evenement introuvable',
    });
  }

  // Validation de la capacité
  if (
    req.body.capacity !== undefined &&
    (!Number.isInteger(req.body.capacity) || req.body.capacity <= 0)
  ) {
    return res.status(400).json({
      message: 'La capacité doit être supérieure à zéro',
    });
  }

  event.title = req.body.title ?? event.title;
  event.description = req.body.description ?? event.description;
  event.date = req.body.date ?? event.date;
  event.category = req.body.category ?? event.category;
  event.venue = req.body.venue ?? event.venue;
  event.capacity = req.body.capacity ?? event.capacity;

  res.json(event);
});

// DELETE : supprimer un événement
app.delete('/events/:id', (req, res) => {
  const id = parseInt(req.params.id);

  const index = events.findIndex((e) => e.id === id);

  if (index === -1) {
    return res.status(404).json({
      message: 'Evenement introuvable',
    });
  }

  const deletedEvent = events.splice(index, 1);

  res.json({
    message: 'Evenement supprime avec succes',
    event: deletedEvent[0],
  });
});

// Serveur
const PORT = 3001;

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
