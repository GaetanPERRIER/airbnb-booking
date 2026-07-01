const API_URL = '/api';

let logementSelectionne = null;

// Rechercher des logements avec filtres avancés
async function rechercher() {
    const ville = document.getElementById('ville').value;
    const prix_max = document.getElementById('prix_max').value;
    const type = document.getElementById('type').value;

    // Construction de l'URL avec validation des paramètres
    let url = `${API_URL}/logements?`;
    const params = [];

    if (ville && ville.trim()) {
        params.push(`ville=${encodeURIComponent(ville.trim())}`);
    }
    if (prix_max && prix_max > 0) {
        params.push(`prix_max=${prix_max}`);
    }
    if (type && type.trim()) {
        params.push(`type=${encodeURIComponent(type)}`);
    }

    url += params.join('&');

    try {
        const response = await fetch(url);
        if (!response.ok) throw new Error('Erreur de connexion');
        const logements = await response.json();
        afficherResultats(logements);
    } catch (err) {
        document.getElementById('resultats').innerHTML =
            '<p class="error">❌ Erreur de connexion à l\'API</p>';
        console.error(err);
    }
}

// Afficher les résultats
function afficherResultats(logements) {
    const container = document.getElementById('resultats');
    if (logements.length === 0) {
        container.innerHTML = '<p class="error">Aucun logement trouvé.</p>';
        return;
    }
    container.innerHTML = logements.map(l => `
        <div class="card">
            <h3>${l.titre}</h3>
            <p class="ville">📍 ${l.ville}</p>
            <p class="type">🏷️ ${l.type}</p>
            <p>👥 Jusqu'à ${l.capacite} personnes</p>
            <p class="prix">${l.prix_nuit}€ <span style="font-size: 0.8rem; font-weight: normal;">/ nuit</span></p>
            <p>${l.description}</p>
            <button onclick="ouvrirModalReservation(${l.id}, '${l.titre}', ${l.prix_nuit})">
                Réserver
            </button>
        </div>
    `).join('');
}

// Ouvrir le modal de réservation avec validation des dates
function ouvrirModalReservation(id, titre, prixNuit) {
    logementSelectionne = { id, titre, prixNuit };
    document.getElementById('logement_id').value = id;
    document.getElementById('modal-reservation').style.display = 'block';

    // Réinitialiser le formulaire
    document.getElementById('form-reservation').reset();
    document.getElementById('logement_id').value = id;
    document.getElementById('prix_total_display').textContent = '0';
    document.getElementById('prix_total').value = '0';

    // Définir la date minimale à aujourd'hui
    const aujourdhui = new Date().toISOString().split('T')[0];
    document.getElementById('date_debut').setAttribute('min', aujourdhui);
    document.getElementById('date_fin').setAttribute('min', aujourdhui);

    // Calculer le prix automatiquement lors du changement de dates
    document.getElementById('date_debut').addEventListener('change', calculerPrix);
    document.getElementById('date_fin').addEventListener('change', calculerPrix);
}

// Fermer le modal
function fermerModal() {
    document.getElementById('modal-reservation').style.display = 'none';
    logementSelectionne = null;
}

// Calculer le prix total
function calculerPrix() {
    if (!logementSelectionne) return;

    const dateDebut = new Date(document.getElementById('date_debut').value);
    const dateFin = new Date(document.getElementById('date_fin').value);

    if (dateDebut && dateFin && dateFin > dateDebut) {
        const diffTemps = Math.abs(dateFin - dateDebut);
        const diffJours = Math.ceil(diffTemps / (1000 * 60 * 60 * 24));
        const prixTotal = diffJours * logementSelectionne.prixNuit;

        document.getElementById('prix_total_display').textContent = prixTotal.toFixed(2);
        document.getElementById('prix_total').value = prixTotal.toFixed(2);
    }
}

// Soumettre une réservation
async function soumettreReservation(event) {
    event.preventDefault();

    const data = {
        logement_id: parseInt(document.getElementById('logement_id').value),
        nom_client: document.getElementById('nom_client').value,
        email: document.getElementById('email').value,
        date_debut: document.getElementById('date_debut').value,
        date_fin: document.getElementById('date_fin').value,
        prix_total: parseFloat(document.getElementById('prix_total').value)
    };

    try {
        const response = await fetch(`${API_URL}/reservations`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(data)
        });

        if (!response.ok) throw new Error('Erreur lors de la réservation');

        const result = await response.json();
        alert('✅ Réservation confirmée avec succès !');
        fermerModal();

    } catch (err) {
        alert('❌ Erreur lors de la réservation : ' + err.message);
        console.error(err);
    }
}

// Afficher toutes les réservations
async function afficherReservations() {
    try {
        const response = await fetch(`${API_URL}/reservations`);
        if (!response.ok) throw new Error('Erreur de connexion');

        const reservations = await response.json();
        const container = document.getElementById('liste-reservations');

        if (reservations.length === 0) {
            container.innerHTML = '<p>Aucune réservation pour le moment.</p>';
            return;
        }

        container.innerHTML = reservations.map(r => `
            <div class="reservation-card">
                <h4>${r.titre}</h4>
                <p><strong>Client :</strong> ${r.nom_client} (${r.email})</p>
                <p><strong>Dates :</strong> ${formatDate(r.date_debut)} → ${formatDate(r.date_fin)}</p>
                <p><strong>Prix total :</strong> ${r.prix_total}€</p>
                <p><strong>Réservé le :</strong> ${formatDateTime(r.created_at)}</p>
            </div>
        `).join('');

    } catch (err) {
        document.getElementById('liste-reservations').innerHTML =
            '<p class="error">❌ Erreur lors du chargement des réservations</p>';
        console.error(err);
    }
}

// Formater une date
function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('fr-FR');
}

// Formater une date et heure
function formatDateTime(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('fr-FR') + ' ' + date.toLocaleTimeString('fr-FR');
}

// Fermer le modal en cliquant en dehors
window.onclick = function(event) {
    const modal = document.getElementById('modal-reservation');
    if (event.target === modal) {
        fermerModal();
    }
}

// Charger tous les logements au démarrage
rechercher();
