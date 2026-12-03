# 🇸🇳 Sénégal Pharmacy Finder

### Votre santé, notre priorité.

**Sénégal Pharmacy Finder** est une plateforme numérique conçue pour faciliter l'accès aux pharmacies au Sénégal. Elle permet aux utilisateurs de localiser les pharmacies à proximité de leur position, de consulter leurs informations, de rechercher des médicaments et d'identifier les pharmacies de garde.

L'ambition du projet est de construire une solution nationale couvrant les différentes régions du Sénégal, afin que chaque utilisateur puisse trouver une pharmacie où qu'il se trouve dans le pays.

---

## 🌍 Présentation du projet

La plateforme répond à plusieurs difficultés rencontrées par les populations :

- Trouver rapidement une pharmacie à proximité.
- Identifier les pharmacies de garde.
- Obtenir les coordonnées et les informations des pharmacies.
- Rechercher un médicament dans une base de données centralisée.
- Consulter les disponibilités des médicaments communiquées par les pharmacies.
- Faciliter la mise à jour des stocks par les pharmaciens.

Sénégal Pharmacy Finder vise à créer un environnement numérique reliant les patients, les pharmacies et les professionnels de santé.

## ✨ Fonctionnalités principales

### 1. Géolocalisation des pharmacies

- Localisation de l'utilisateur à partir de sa position GPS.
- Affichage des pharmacies situées à proximité sur une carte interactive.
- Calcul de la distance entre l'utilisateur et les pharmacies.
- Possibilité de rechercher une pharmacie dans n'importe quelle région du Sénégal.
- Affichage des itinéraires vers les pharmacies.

### 2. Annuaire national des pharmacies

La plateforme a vocation à intégrer les pharmacies existantes dans les 14 régions du Sénégal :

- Dakar
- Diourbel
- Fatick
- Kaffrine
- Kaolack
- Kédougou
- Kolda
- Louga
- Matam
- Saint-Louis
- Sédhiou
- Tambacounda
- Thiès
- Ziguinchor

Chaque établissement doit disposer d'une fiche contenant, dans la mesure où les informations sont disponibles et vérifiées :

- Nom officiel de la pharmacie.
- Adresse complète.
- Région, département et commune.
- Coordonnées GPS.
- Numéro de téléphone réel.
- Horaires d'ouverture.
- Statut de pharmacie de garde.
- Informations complémentaires.

**Fiabilité des données :** les coordonnées, numéros de téléphone et informations des établissements doivent provenir de sources fiables et faire l'objet de vérifications. Les informations non confirmées ne doivent pas être présentées comme vérifiées.

### 3. Recherche de médicaments

Une base de données centralisée permet de rechercher des médicaments.

Chaque fiche médicament peut contenir :

- Nom commercial.
- Dénomination commune internationale (DCI).
- Catégorie thérapeutique.
- Forme pharmaceutique.
- Dosage.
- Présentation.
- Informations complémentaires.

La recherche doit permettre de retrouver un médicament à partir de son nom commercial ou de sa DCI.

### 4. Gestion des stocks pharmaceutiques

Chaque pharmacie disposant d'un accès professionnel peut gérer son inventaire.

Fonctionnalités prévues :

- Ajouter un médicament.
- Modifier les informations d'un produit.
- Mettre à jour les quantités disponibles.
- Signaler une rupture de stock.
- Réapprovisionner un produit.
- Consulter l'historique des mouvements de stock.
- Actualiser les disponibilités communiquées aux utilisateurs.

Les disponibilités affichées doivent être associées à une date de dernière mise à jour.

### 5. Pharmacies de garde

- Consultation des pharmacies de garde.
- Recherche par région et localité.
- Géolocalisation des établissements de garde.
- Consultation des coordonnées et des horaires.
- Affichage des informations relatives aux périodes de garde.

Les périodes de garde doivent être alimentées par des informations officielles ou vérifiées et actualisées régulièrement.

### 6. Espace professionnel

Un espace sécurisé est prévu pour les pharmacies et leurs responsables.

Il permettra notamment :

- La gestion des informations de l'établissement.
- La gestion du catalogue de médicaments.
- La mise à jour des stocks.
- La consultation des demandes et informations liées à l'établissement.
- Le suivi des activités.

L'accès aux fonctionnalités professionnelles doit être réservé aux établissements et utilisateurs autorisés.

### 7. Administration de la plateforme

Un espace d'administration permettra de :

- Gérer les établissements pharmaceutiques.
- Vérifier les informations des pharmacies.
- Gérer les comptes professionnels.
- Administrer le catalogue des médicaments.
- Contrôler les informations publiées.
- Suivre les données et les activités de la plateforme.

---

## 🗺️ Couverture géographique

L'objectif est de proposer un annuaire couvrant l'ensemble du territoire sénégalais.

La couverture nationale ne doit pas être considérée comme complète tant que les établissements n'ont pas été recensés et vérifiés.

La plateforme doit également permettre d'ajouter progressivement de nouvelles pharmacies sans modification majeure de son architecture.

---

## 🛠️ Technologies

Le projet utilise une architecture web moderne.

Les technologies et services effectivement utilisés doivent être documentés à partir de la configuration réelle du dépôt.

Composants fonctionnels :

- Interface web responsive.
- Cartographie interactive.
- Service de géolocalisation.
- Base de données centralisée.
- Authentification sécurisée.
- Gestion des établissements.
- Gestion des médicaments et des stocks.
- Interface d'administration.

---

## 🗃️ Gestion et fiabilité des données

La qualité des données constitue une priorité du projet.

Les informations relatives aux pharmacies doivent être collectées à partir de sources fiables, notamment les organismes compétents, les annuaires professionnels reconnus et les établissements eux-mêmes.

Les règles suivantes doivent être respectées :

1. Ne pas inventer de pharmacies.
2. Ne pas générer de faux numéros de téléphone.
3. Ne pas attribuer de fausses coordonnées GPS.
4. Vérifier l'existence des établissements.
5. Distinguer les informations vérifiées des informations en attente de confirmation.
6. Conserver la date de dernière vérification.
7. Permettre aux administrateurs de corriger les informations obsolètes.

Les données de stock doivent être actualisées par les pharmacies elles-mêmes ou par des utilisateurs professionnels autorisés.

---

## 🔐 Sécurité et confidentialité

La plateforme doit respecter les bonnes pratiques de sécurité :

- Authentification des utilisateurs.
- Gestion des rôles et permissions.
- Protection des données personnelles.
- Sécurisation des accès professionnels.
- Validation des données envoyées.
- Protection des opérations de gestion des stocks.

La géolocalisation doit être utilisée avec l'autorisation de l'utilisateur.

---

## 📱 Expérience utilisateur

Sénégal Pharmacy Finder est conçu pour être accessible sur :

- Ordinateurs.
- Smartphones.
- Tablettes.

L'interface doit être responsive, intuitive et adaptée aux différents profils d'utilisateurs.

L'objectif est de permettre à une personne de trouver rapidement une pharmacie, même lorsqu'elle se trouve dans une localité éloignée des grands centres urbains.

---

## 🚀 Application en ligne

**Application :** [Sénégal Pharmacy Finder](https://senegal-pharmacy-finder.lovable.app)

**Éditeur du projet :** [Lovable](https://lovable.dev/projects/64956125-7f61-4701-b326-927f48d966b4)

**Dépôt GitHub :** [PHARMACIE-GARDE](https://github.com/ibnousarr85-eng/PHARMACIE-GARDE)

---

## 💻 Installation et développement local

### Prérequis

- Node.js
- npm
- Git

### Cloner le projet

```bash
git clone https://github.com/ibnousarr85-eng/PHARMACIE-GARDE.git
```

### Accéder au dossier

```bash
cd PHARMACIE-GARDE
```

### Installer les dépendances

```bash
npm install
```

### Démarrer le serveur de développement

```bash
npm run dev
```

Les commandes de démarrage et les dépendances peuvent varier selon la configuration actuelle du projet.

---

## 🎯 Vision du projet

Faire de Sénégal Pharmacy Finder une plateforme de référence pour la recherche de pharmacies et de médicaments au Sénégal.

Notre ambition est de rapprocher les populations des établissements pharmaceutiques grâce à la technologie, à la géolocalisation et à des informations fiables et actualisées.

### Sénégal Pharmacy Finder

**Trouver une pharmacie ne devrait jamais être un obstacle à l'accès aux soins.**
