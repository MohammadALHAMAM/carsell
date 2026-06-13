# CarSell - Marktplatz für gebrauchte Autos und Motorräder

CarSell ist eine vollständige Marktplatz-Anwendung für den Kauf und Verkauf von gebrauchten Fahrzeugen (Autos und Motorräder).

## 🎯 Features

- ✅ Benutzerregistrierung und Login
- ✅ Fahrzeug-Anzeigen erstellen und verwalten
- ✅ Suchfunktion mit Filtern (Preis, Marke, Kilometerstand, etc.)
- ✅ Detaillierte Fahrzeug-Details mit Fotos
- ✅ Messaging zwischen Käufern und Verkäufern
- ✅ Benutzerprofil und Bewertungssystem

## 🏗️ Projektstruktur

```
carsell/
├── backend/                 # Python/Flask API
│   ├── app.py              # Hauptanwendung
│   ├── models.py           # Datenbankmodelle
│   ├── routes.py           # API Routes
│   ├── auth.py             # Authentifizierung
│   ├── requirements.txt     # Python Dependencies
│   └── config.py           # Konfiguration
│
├── frontend/               # React Frontend
│   ├── src/
│   │   ├── components/     # React Komponenten
│   │   ├── pages/          # Seiten
│   │   ├── services/       # API Services
│   │   └── App.js          # Hauptkomponente
│   └── package.json        # NPM Dependencies
│
└── README.md
```

## 🚀 Installation

### Backend (Python/Flask)

```bash
cd backend
pip install -r requirements.txt
python app.py
```

Der Backend läuft dann auf: `http://localhost:5000`

### Frontend (React)

```bash
cd frontend
npm install
npm start
```

Das Frontend läuft dann auf: `http://localhost:3000`

## 📝 API Endpoints

- `POST /api/auth/register` - Neuen Benutzer registrieren
- `POST /api/auth/login` - Benutzer anmelden
- `GET /api/listings` - Alle Fahrzeug-Anzeigen abrufen
- `POST /api/listings` - Neue Anzeige erstellen
- `GET /api/listings/:id` - Detaillierte Fahrzeug-Info
- `PUT /api/listings/:id` - Anzeige bearbeiten
- `DELETE /api/listings/:id` - Anzeige löschen
- `POST /api/messages` - Nachricht senden

## 🛠️ Technologie Stack

**Backend:**
- Python 3.8+
- Flask
- SQLAlchemy (ORM)
- PostgreSQL / SQLite

**Frontend:**
- React 18
- Axios (HTTP Client)
- React Router
- Bootstrap / Tailwind CSS

## 📄 Lizenz

MIT

---

**Viel Erfolg mit CarSell! 🎉**