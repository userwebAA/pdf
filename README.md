# Générateur d'ordonnances

Application Next.js simple pour générer des ordonnances médicales professionnelles, avec lignes de prescription et prix en **FCFA**.

## Fonctionnalités

- Informations du cabinet et du médecin
- Informations du patient (nom, âge, date)
- Lignes de prescription : médicament, posologie, quantité, prix unitaire (FCFA)
- Calcul automatique du total en FCFA
- Aperçu en temps réel avec rendu professionnel
- Impression / export PDF (mise en page A4 optimisée)

## Stack

- Next.js 14 (App Router)
- React 18 + TypeScript
- TailwindCSS
- lucide-react (icônes)

## Démarrage

```bash
npm install
npm run dev
```

Ouvrez ensuite [http://localhost:3000](http://localhost:3000).

Pour imprimer ou enregistrer en PDF, cliquez sur **Imprimer / PDF** (utilisez « Enregistrer au format PDF » dans la boîte de dialogue d'impression).
