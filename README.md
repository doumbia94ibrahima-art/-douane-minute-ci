# Douane Minute CI — Prototype V1

## Lancer le prototype
Ouvrir `index.html` dans un navigateur moderne (Chrome, Safari, Edge).

## Fonctions disponibles
- Tableau de bord
- Création, modification et suppression de dossiers
- Saisie des informations importateur, fournisseur, facture, Incoterm, fret et assurance
- Ajout de plusieurs articles avec quantité, valeur, origine et HS Code proposé
- Sauvegarde locale dans le navigateur (`localStorage`)
- Génération d’un état de codage imprimable / PDF à partir des articles saisis
- Export CSV par dossier

## Limites importantes
Ceci est un prototype front-end de démonstration. Il ne comprend pas encore :
- authentification sécurisée et séparation multi-entreprises côté serveur ;
- OCR/IA réel pour lire les PDF et images ;
- référentiel tarifaire officiel validé et moteur de calcul fiscal ivoirien ;
- synchronisation GUCE/SYDAM ;
- stockage cloud, sauvegardes et journal d'audit.

Ne pas utiliser pour établir une déclaration officielle ni saisir de données sensibles en production.
