# InvestPilot

Simulateur de fréquences historiques pour cryptoactifs (prix réels en EUR, CoinGecko). Ni prévision, ni conseil en investissement.

## Mettre en ligne
Settings → Pages → Deploy from a branch → `main` / `(root)`.
En local : `python3 -m http.server`.

## Méthode
- Fenêtres glissantes de la durée choisie.
- Résultat net = montant × (1 − frais)² × prix final / prix initial − montant.
- 70 % les plus anciens : estimation. 30 % les plus récents : test hors échantillon, sans chevauchement.
- Intervalle de Wilson à 95 % sur le nombre de périodes indépendantes. Aucune probabilité sous 30.
- « Objectif touché » ne voit que les prix échantillonnés (les pics intermédiaires manquent).

## À régler avant un lancement commercial
- [ ] Licence commerciale CoinGecko (l'offre gratuite est non commerciale)
- [ ] Nom : vérifier EUIPO / INPI / BOIP (un « Investpilot.ai » existe)
- [ ] Avis d'un juriste : MiFID II, MAR (signaux), MiCA
- [ ] Mentions légales, RGPD, CGV, fonction de rétractation pour les abonnements
- [ ] Transparence IA (AI Act, art. 50) avant d'ajouter l'assistant
- [ ] Actions, ETF, indices : fournisseur accordant un droit d'affichage

## Suite
Supabase Auth et onboarding → portefeuille virtuel → alertes → scanner → mode accompagnement et assistant IA.
