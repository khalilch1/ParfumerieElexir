# Guide du back-office (sans compétence technique)

Connexion : `https://votre-api/app`. Menu de gauche.

## Rôles
- **Propriétaire** : tout, y compris l'équipe (Équipe & rôles) et les clés API.
- **Gestionnaire** : catalogue, commandes, clients, promotions ; pas l'équipe ni les réglages sensibles.
- **Préparateur de commandes** : commandes, expéditions, retours, stocks.
- **Marketing** : produits, promotions, contenu, avis, newsletter ; pas les commandes.
Pour ajouter quelqu'un : Paramètres → Utilisateurs → Inviter, puis **Équipe & rôles** pour choisir son rôle.

## Tableau de bord
Chiffre d'affaires, commandes, panier moyen, courbe (7 / 30 / 90 jours), meilleures ventes et alertes de stock bas (≤ 5 unités).

## Commandes
Commandes → ouvrir une commande : préparer l'expédition (saisir le numéro de suivi : le client reçoit un e-mail), annuler, rembourser, créer un retour. Bouton **Exporter** pour le CSV. Commande manuelle : bouton « Créer » (brouillon de commande).

## Produits
Produits → Créer. Remplir titre, description, **Type = marque**, **Catégorie = famille olfactive**, options *Contenance* et *Concentration*, prix en MAD, stock. Sous la fiche, le bloc **Fiche parfum** permet de saisir genre, notes de tête/cœur/fond et ingrédients. Import/export CSV : boutons en haut de la liste.

## Promotions
Promotions → Créer : code promo, remise automatique, ou « 2 pour 1 ». **Vente flash** : créer une promotion automatique rattachée à la campagne `VENTE-FLASH` avec une date de fin : la boutique affiche le compte à rebours. Cartes cadeaux : produit « Carte cadeau ».

## Clients
Clients et groupes (VIP, Nouveaux clients, Inactifs) pour cibler les promotions.

## Stock, livraison, taxes
Paramètres → Emplacements (stock), Expédition (Amana, Chronopost, retrait ; seuils de gratuité), Taxes (TVA 20 % incluse).

## Avis clients
**Avis clients** : publier, refuser, mettre en avant sur l'accueil, supprimer. Rien n'est public avant validation.

## Contenu
**Contenu** : modifier la bannière d'accueil (texte, image, bouton) et les pages (À propos, FAQ, livraison, CGV…) en Markdown simple ; « Publiée » contrôle la visibilité. Export CSV des abonnés newsletter en bas de page.
