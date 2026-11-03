# SellerFlow - Plan d'implementation de la comptabilite analytique

## Objectif

Implementer une comptabilite analytique pratique pour les petits commerces.
Version 1: methode hybride de centres de couts.

- Charges directes affectees directement.
- Charges indirectes regroupees par centre.
- Charges partagees reparties par regles reutilisables.
- Cout produit au cout moyen pondere.
- Rentabilite par produit, categorie, activite et canal.

## Processus metier

1. Definir produits, categories, commandes, canaux et activites.
2. Definir centres: magasin, online, livraison, marketing, achats, administration.
3. Enregistrer ventes, achats, stocks et depenses.
4. Calculer le cout historique de chaque produit vendu.
5. Classer chaque depense directe ou indirecte.
6. Affecter une charge directe a une cible.
7. Affecter une charge indirecte a un centre.
8. Repartir une charge partagee avec une cle.
9. Calculer le cout complet.
10. Calculer le resultat analytique et la marge.
11. Afficher les sources et laisser le chatbot expliquer.

## Roles

Le schema actuel documente admin et member. Ajouter:

- owner/admin: configuration et acces complet;
- manager: validation des depenses de son equipe;
- employee: saisie des depenses.

Ajouter users.manager_id. Conserver organization_id partout.
Migrer admin vers owner/admin et member vers employee par defaut.

## Depenses

Champs obligatoires:

```
description, amount, date, expense_category, payment_method
```

Champs analytiques:

```
charge_type: direct | indirect
target_type: product | category | order | activity | cost_center
target_id
cost_center_id
allocation_rule_id
```

Parcours progressif:

- Directe: demander produit, categorie, commande ou activite.
- Indirecte: demander centre de cout.
- Partagee: demander regle et afficher l'apercu.
- Refuser une repartition dont le total n'est pas 100%.

Statuts: draft, submitted, approved, rejected.
Seules les depenses approved entrent dans les rapports.

## Regles de repartition

Methodes:

- percentage
- revenue
- units_sold
- quantity
- employee_hours
- delivery_count
- floor_area
- equal_split

Une regle contient categorie, cibles, methode, periode de validite et
createur. Elle est reutilisee mais peut etre remplacee par depense.
Sauvegarder un snapshot dans chaque allocation.

Exemple:

```
Loyer 1 000 MAD
Magasin 60% = 600 MAD
Vente en ligne 40% = 400 MAD
```

Conserver une seule depense originale et plusieurs allocations.
Ne jamais compter l'originale en plus de ses allocations.

## Cout des produits

```
cout_moyen_pondere = valeur_stock / quantite_stock
cout_produit_vendu = quantite_vendue * cout_moyen_pondere
```

A la validation d'une vente, stocker historical_unit_cost et
historical_cost_total dans sale_items. Les futurs achats ne changent pas
les anciens rapports.

## Pipeline backend

Pour une organisation et une periode:

1. Charger ventes validees.
2. Exclure ventes annulees et soustraire remboursements.
3. Calculer chiffre d'affaires.
4. Charger cout historique des produits vendus.
5. Calculer cout des produits vendus.
6. Charger depenses approuvees.
7. Affecter charges directes.
8. Affecter charges indirectes aux centres.
9. Appliquer les regles actives.
10. Creer allocations derivees.
11. Agreger par produit, categorie, canal et activite.
12. Calculer cout complet, resultat et marge.
13. Enregistrer metadonnees et sources.

```
cout_direct = cout_produits_vendus + charges_directes
cout_complet = cout_direct + charges_indirectes_reparties
resultat_analytique = chiffre_affaires - cout_complet
marge = resultat_analytique / chiffre_affaires * 100
```

## Donnees necessaires

```
cost_centers:
  id, organization_id, name, manager_id, active

allocation_rules:
  id, organization_id, expense_category_id, method,
  effective_from, effective_to, active

allocation_rule_targets:
  allocation_rule_id, target_type, target_id, weight_or_percentage

expenses extensions:
  status, charge_type, target_type, target_id, cost_center_id,
  allocation_rule_id, created_by, approved_by

expense_allocations:
  expense_id, target_type, target_id, amount, percentage, rule_snapshot

sale_items extensions:
  historical_unit_cost, historical_cost_total
```

## Page Expenses

Implementer:

- creation;
- modification avant approbation;
- soumission;
- approbation/rejet;
- filtres periode, categorie, centre, statut;
- apercu et detail des allocations;
- liste des depenses non affectees.

Une depense approuvee ne change pas silencieusement.

## Page Analytics

Indicateurs:

- chiffre d'affaires;
- cout produits vendus;
- charges directes;
- charges indirectes;
- cout complet;
- resultat analytique;
- marge.

Rapports:

- par produit;
- par categorie;
- par canal;
- par centre;
- par categorie de depense;
- direct contre indirect;
- affecte contre non affecte;
- evolution mensuelle.

Chaque ligne permet un drill-down vers ventes, achats, depenses, allocations
et regles.

## Chatbot

Le backend fournit indicateurs et sources au chatbot.
Questions: baisse du resultat, categorie rentable, repartition du loyer,
couts indirects, depenses non affectees, meilleure marge.

Chaque reponse contient periode, montants, formule, sources et regle.
Le chatbot n'ecrit jamais sans action explicite.

## Tests et acceptation

- Direct affecte a un produit.
- Indirect affecte a un centre.
- Loyer partage entre deux canaux.
- Repartition revenue correcte.
- Total 95% refuse.
- Depense rejetee exclue.
- Deux achats donnent le bon cout moyen.
- Vente conserve son cout historique.
- Remboursement inverse revenu et cout.
- Depense non affectee visible.
- Allocations totalisent la depense.
- Drill-down egal au resume.
- Isolation entre organisations.
- Chatbot identique au rapport.

## Hors perimetre v1

TVA, declarations fiscales, bilan, partie double, journaux comptables,
methode ABC complete, FIFO et cloture avancee.

La version 1 est un outil de controle de gestion, pas de comptabilite legale.
