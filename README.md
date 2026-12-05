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


## Lecture automatique des factures (test V1)

- Depuis l’onglet **Lire une facture**, importer un PDF ou une image JPG/PNG/WEBP (8 Mo maximum).
- L’extraction utilise l’API OpenAI côté serveur. La clé API n’est jamais placée dans le navigateur ni dans le dépôt GitHub.
- Dans Vercel > Project > Settings > Environment Variables, configurer :
  - `OPENAI_API_KEY` : clé API du projet OpenAI.
  - `INVOICE_ACCESS_CODE` : code privé à communiquer uniquement aux testeurs autorisés.
  - Facultatif : `OPENAI_MODEL` (par défaut `gpt-4.1`).
- Après ajout/modification des variables, redéployer le projet.
- Le code d’accès est un verrou de test partagé, pas un système de comptes. Ne pas utiliser avec des documents confidentiels ou un déploiement public à grande échelle avant la mise en place d’une authentification, d’une limitation d’usage et d’une politique de conservation des documents.
- Les résultats sont des extractions à vérifier. Le modèle ne valide pas officiellement les codes HS et ne doit pas inventer l’origine des marchandises.
