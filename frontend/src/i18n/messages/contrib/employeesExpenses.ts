import type { ContribLocaleMessages } from "./types";

export const messages: ContribLocaleMessages = {
  en: {
    empExp: {
      // EmployeeTable
      team: "Team",
      membersCount: "{count} members",
      tableEmployee: "Employee",
      tableRole: "Role",
      tableEmail: "Email",
      tableStatus: "Status",
      tableActions: "Actions",
      loadingEmployees: "Loading employees...",
      couldNotLoadEmployees: "Could not load employees",
      employeeRemoved: "Employee removed",
      couldNotRemoveEmployee: "Could not remove employee",
      removeEmployeeTitle: "Remove employee",
      removeEmployeeDesc: "Are you sure you want to remove <strong>{name}</strong>? This action cannot be undone.",
      removeConfirm: "Remove",
      noEmployeeFound: "No employee found.",

      // InviteEmployeeModal
      inviteEmployeeTitle: "Invite employee",
      inviteEmployeeSubtitle: "Send an invitation to join your SellerFlow workspace.",
      invitationSent: "Invitation sent!",
      invitationSentDesc: "Invitation successfully sent to {email}!",
      done: "Done",
      emailAddressLabel: "Email address",
      emailPlaceholder: "employee@example.com",
      roleLabel: "Role",
      selectRole: "Select a role",
      roleManager: "Manager",
      roleCashier: "Cashier",
      roleAccountant: "Accountant",
      errorEnterEmail: "Please enter the employee email",
      errorSelectRole: "Please select a role",
      sending: "Sending...",
      sendInvitation: "Send invitation",
      cancel: "Cancel",

      // PermissionTable
      permissionTitle: "Permission",
      permissionSubtitle: "What the {role} role can do",
      sectionHeader: "Sections",
      failedFetchPermission: "Failed to fetch permissions",
      failedSavePermission: "Failed to save permissions",
      actionCreate: "Create",
      actionDelete: "Delete",
      actionEdit: "Edit",
      actionView: "View",
      loadingPermissions: "Loading permissions...",
      noChangesToSave: "No changes to save",
      permissionsUpdated: "Permissions updated successfully",
      saving: "Saving...",
      saveChanges: "Save changes",

      // RemoveOrgButton
      removeOrgButton: "Remove organization",
      checkingAccess: "Checking access...",
      removeOrgTitle: "Remove organization",
      removeOrgDesc: "Permanently remove <strong>{name}</strong>? Everyone will lose access to this workspace.",
      removeOrgConfirm: "Remove organization",
      keepOrg: "Keep organization",
      couldNotCheckRemove: "Could not check whether you can remove this organization",
      onlyOwnerCanRemove: "Only the organization owner with the admin role can remove it",
      couldNotRemoveOrg: "Could not remove the organization",

      // ExpenseForm
      editExpenseTitle: "Edit expense",
      addExpenseTitle: "Add an expense",
      cancelEdit: "Cancel edit",
      sectionWhatPaidFor: "What did you pay for?",
      sectionHowMuch: "How much?",
      hintAmountVat: "Amount without VAT (HT), then the VAT rate.",
      vatPreview: "VAT: {vat} MAD · Total TTC: {ttc} MAD",
      vatDeductibleLabel: "Can you recover this VAT? (deductible)",
      sectionWhen: "When?",
      sectionIsPaid: "Is it paid?",
      howLabel: "How?",
      payBeforeLabel: "Pay before:",
      sectionCostKind: "What kind of cost is it?",
      sectionCostFor: "Who is this cost for?",
      hintActivityUses: "Which activity of your shop uses it.",
      hideDetails: "Hide details",
      moreDetails: "More details (optional)",
      receiptPlaceholder: "Receipt / invoice n°",
      noSupplierOption: "No supplier",
      addSupplierButton: "+ Add a supplier",
      supplierPlaceholder: "e.g. Lydec",
      notePlaceholder: "Note (e.g. Rent November)",
      errorChooseCategory: "Choose what you paid for.",
      errorEnterUsefulLife: "Enter how many years you will use this equipment.",
      errorAmountPositive: "Enter an amount greater than 0.",
      errorVatDeductible: "Say if you can recover this VAT.",
      errorDueDate: "Choose the date you must pay before.",
      errorChooseActivity: "Choose the activity this cost is for.",
      errorSplitTotal: "The split must total 100% (now {total}%).",
      toastSaved: "Saved: {name}   {amount} MAD",
      toastUpdated: "Updated: {name}   {amount} MAD",
      serverNotReachable: "The server is not reachable.",
      errorLoadCategories: "Could not load your categories.",
      errorLoadActivities: "Could not load your activities.",
      errorLoadSuppliers: "Could not load your suppliers.",
      errorCategoryExists: "This category already exists.",
      errorAddCategory: "Could not add the category.",
      errorActivityExists: "This activity already exists.",
      errorAddActivity: "Could not add the activity.",
      errorAddSupplier: "Could not add the supplier.",
      errorSaveExpense: "Could not save the expense.",

      // ExpenseList
      expensesEntered: "Expenses entered",
      expensesSubtitle: "Newest first, for the chosen filters.",
      loadingExpenses: "Loading your expenses...",
      noExpensesYet: "No expenses yet. Fill the form to add one.",
      equipmentBadge: "Equipment · {years} years",
      equipmentBadgeRate: "Equipment · {rate} % per year",
      errorRateTooHigh: "The yearly rate cannot be more than 100 %.",
      rateHint: "Or a yearly rate (optional, e.g. 15 %). If you fill it, it replaces the years.",
      percentPerYear: "% per year",
      paidOn: "Paid on {date}",
      toPayBefore: "To pay before {date}",
      closedMonthLocked: "Closed month · locked",
      notCountedInCosts: "Not counted in activity costs",
      allocationFormat: "{name} {percent}% · {amount} MAD",
      loadingMore: "Loading more...",

      // ExpenseManager
      noPermissionExpenses: "You don't have permission to view Expenses.",

      // AddCategoryInput (additional)
      categoryPlaceholder: "e.g. Cleaning",
      accountTypeLabel: "What kind of expense is it closest to?",
      vatRateLabel: "Usual VAT rate?",
      behaviorLabel: "Fixed or variable?",
      addButton: "Add",

      // AddOptionInput (additional)
      addOptionAdd: "Add",
      addOptionCancel: "Cancel",

      // CostAllocationFields
      whichActivityLabel: "Which activity?",
      splitCostLabel: "Split the cost (total must be 100%)",
      splitTotal: "Total: {total}%",
      excludedMessage: "This amount stays in general accounting but is not counted in the cost of your activities.",
      addActivityButton: "+ Add an activity",
      addActivityPlaceholder: "e.g. Delivery, Workshop",

      // EquipmentFields
      equipmentInfo: "Equipment is not an expense: it is an <strong>asset</strong> (immobilisation). Its cost is spread over the years you use it (amortissement).",
      equipmentTypeLabel: "What kind of equipment?",
      usefulLifeLabel: "How many years will you use it?",
      yearsUnit: "years",
      yearlyDepreciation: "About {amount} MAD of cost per year.",

      // FormSection (uses title/hint props - no new keys needed)

      // MarkAsPaidForm (uses existing keys from base expenses.* and common.*)

      // SplitRow
      madSuffix: "MAD",
      percentSign: "%",

      // ExpenseFilters (uses base expenses.allMonths, expenses.unpaidOnly)

      // expenseOptions.ts - labelKeys for ChoiceOption arrays
      // defaultCategories - name becomes labelKey
      catRent: "Rent",
      catElectricityWater: "Electricity & water",
      catInternetPhone: "Internet & phone",
      catDelivery: "Delivery",
      catAdvertising: "Advertising",
      catRepairs: "Repairs",
      catBankFees: "Bank fees",
      catSalaries: "Salaries",
      catInsurance: "Insurance",
      catOther: "Other",

      // expenseAccountOptions
      accRent: "Rent",
      accWaterElectricity: "Water & electricity",
      accPhoneInternet: "Phone & internet",
      accTransportDelivery: "Transport & delivery",
      accAdvertising: "Advertising",
      accRepairsMaintenance: "Repairs & maintenance",
      accInsurance: "Insurance",
      accBankFees: "Bank fees",
      accStaff: "Staff",
      accFinesPenalties: "Fines & penalties",
      accOther: "Other",
      accRawMaterials: "Raw materials",
      accConsumableSupplies: "Consumable supplies",
      accPackaging: "Packaging",

      // purchaseKindOptions
      kindExpense: "An expense (rent, bills, services...)",
      kindEquipment: "Equipment (kept more than 1 year)",

      // equipmentTypeOptions
      equipComputerIT: "Computer & IT",
      equipFurniture: "Furniture",
      equipOfficeEquipment: "Office equipment",
      equipToolsMachines: "Tools & machines",
      equipVehicle: "Vehicle",
      equipShopFittings: "Shop fittings",

      // vatRateOptions - keep as-is (0%, 7%, etc. are universal)

      // yesNoOptions
      yes: "Yes",
      no: "No",

      // paymentStatusOptions
      statusPaid: "Yes, paid",
      statusUnpaid: "Not yet",

      // paymentMethodOptions
      methodCash: "Cash",
      methodCard: "Card",
      methodTransfer: "Transfer",
      methodCheck: "Check",

      // costBehaviorOptions
      behaviorFixed: "Fixed (same every month)",
      behaviorVariable: "Variable (changes with activity)",

      // chargeTypeOptions
      chargeDirect: "One activity only",
      chargeIndirect: "Shared between activities",
      chargeExcluded: "Not a business cost (e.g. fines)",

      // Employees page
      pageEmployeesTitle: "Employees",
      pageEmployeesSubtitle: "Manage your team and employee information and what each person can access.",
      inviteEmployeeButton: "Invite employee",
      accessDeniedEmployees: "Only the organization administrator can manage employees and role permissions.",

      // Expenses page
      pageExpensesTitle: "Expenses",
      pageExpensesSubtitle: "Record and categorize everything your business spends.",
    },
  },
  fr: {
    empExp: {
      // EmployeeTable
      team: "Équipe",
      membersCount: "{count} membres",
      tableEmployee: "Employé",
      tableRole: "Rôle",
      tableEmail: "E-mail",
      tableStatus: "Statut",
      tableActions: "Actions",
      loadingEmployees: "Chargement des employés...",
      couldNotLoadEmployees: "Impossible de charger les employés",
      employeeRemoved: "Employé retiré",
      couldNotRemoveEmployee: "Impossible de retirer l'employé",
      removeEmployeeTitle: "Retirer l'employé",
      removeEmployeeDesc: "Êtes-vous sûr de vouloir retirer <strong>{name}</strong> ? Cette action est irréversible.",
      removeConfirm: "Retirer",
      noEmployeeFound: "Aucun employé trouvé.",

      // InviteEmployeeModal
      inviteEmployeeTitle: "Inviter un employé",
      inviteEmployeeSubtitle: "Envoyer une invitation pour rejoindre votre espace de travail SellerFlow.",
      invitationSent: "Invitation envoyée !",
      invitationSentDesc: "Invitation envoyée avec succès à {email} !",
      done: "Terminé",
      emailAddressLabel: "Adresse e-mail",
      emailPlaceholder: "employe@entreprise.com",
      roleLabel: "Rôle",
      selectRole: "Sélectionner un rôle",
      roleManager: "Gestionnaire",
      roleCashier: "Caissier",
      roleAccountant: "Comptable",
      errorEnterEmail: "Veuillez entrer l'e-mail de l'employé",
      errorSelectRole: "Veuillez sélectionner un rôle",
      sending: "Envoi...",
      sendInvitation: "Envoyer l'invitation",
      cancel: "Annuler",

      // PermissionTable
      permissionTitle: "Permission",
      permissionSubtitle: "Ce que le rôle {role} peut faire",
      sectionHeader: "Sections",
      failedFetchPermission: "Échec de la récupération des permissions",
      failedSavePermission: "Échec de l'enregistrement des permissions",
      actionCreate: "Créer",
      actionDelete: "Supprimer",
      actionEdit: "Modifier",
      actionView: "Voir",
      loadingPermissions: "Chargement des permissions...",
      noChangesToSave: "Aucune modification à enregistrer",
      permissionsUpdated: "Permissions mises à jour avec succès",
      saving: "Enregistrement...",
      saveChanges: "Enregistrer les modifications",

      // RemoveOrgButton
      removeOrgButton: "Supprimer l'organisation",
      checkingAccess: "Vérification de l'accès...",
      removeOrgTitle: "Supprimer l'organisation",
      removeOrgDesc: "Supprimer définitivement <strong>{name}</strong> ? Tout le monde perdra l'accès à cet espace de travail.",
      removeOrgConfirm: "Supprimer l'organisation",
      keepOrg: "Conserver l'organisation",
      couldNotCheckRemove: "Impossible de vérifier si vous pouvez supprimer cette organisation",
      onlyOwnerCanRemove: "Seul le propriétaire de l'organisation avec le rôle admin peut la supprimer",
      couldNotRemoveOrg: "Impossible de supprimer l'organisation",

      // ExpenseForm
      editExpenseTitle: "Modifier la dépense",
      addExpenseTitle: "Ajouter une dépense",
      cancelEdit: "Annuler la modification",
      sectionWhatPaidFor: "Pour quoi avez-vous payé ?",
      sectionHowMuch: "Combien ?",
      hintAmountVat: "Montant hors TVA (HT), puis le taux de TVA.",
      vatPreview: "TVA : {vat} MAD · Total TTC : {ttc} MAD",
      vatDeductibleLabel: "Pouvez-vous récupérer cette TVA ? (déductible)",
      sectionWhen: "Quand ?",
      sectionIsPaid: "Est-elle payée ?",
      howLabel: "Comment ?",
      payBeforeLabel: "Payer avant :",
      sectionCostKind: "Quel type de coût est-ce ?",
      sectionCostFor: "Pour qui est ce coût ?",
      hintActivityUses: "Quelle activité de votre boutique l'utilise.",
      hideDetails: "Masquer les détails",
      moreDetails: "Plus de détails (optionnel)",
      receiptPlaceholder: "N° de reçu / facture",
      noSupplierOption: "Aucun fournisseur",
      addSupplierButton: "+ Ajouter un fournisseur",
      supplierPlaceholder: "ex. Lydec",
      notePlaceholder: "Note (ex. Loyer novembre)",
      errorChooseCategory: "Choisissez pour quoi vous avez payé.",
      errorEnterUsefulLife: "Entrez le nombre d'années d'utilisation de l'équipement.",
      errorAmountPositive: "Entrez un montant supérieur à 0.",
      errorVatDeductible: "Indiquez si vous pouvez récupérer cette TVA.",
      errorDueDate: "Choisissez la date limite de paiement.",
      errorChooseActivity: "Choisissez l'activité concernée par ce coût.",
      errorSplitTotal: "La répartition doit totaliser 100 % (actuellement {total} %).",
      toastSaved: "Enregistré : {name}   {amount} MAD",
      toastUpdated: "Modifié : {name}   {amount} MAD",
      serverNotReachable: "Le serveur est inaccessible.",
      errorLoadCategories: "Impossible de charger vos catégories.",
      errorLoadActivities: "Impossible de charger vos activités.",
      errorLoadSuppliers: "Impossible de charger vos fournisseurs.",
      errorCategoryExists: "Cette catégorie existe déjà.",
      errorAddCategory: "Impossible d'ajouter la catégorie.",
      errorActivityExists: "Cette activité existe déjà.",
      errorAddActivity: "Impossible d'ajouter l'activité.",
      errorAddSupplier: "Impossible d'ajouter le fournisseur.",
      errorSaveExpense: "Impossible d'enregistrer la dépense.",

      // ExpenseList
      expensesEntered: "Dépenses enregistrées",
      expensesSubtitle: "Les plus récentes en premier, selon les filtres choisis.",
      loadingExpenses: "Chargement de vos dépenses...",
      noExpensesYet: "Aucune dépense pour l'instant. Remplissez le formulaire pour en ajouter une.",
      equipmentBadge: "Équipement · {years} ans",
      equipmentBadgeRate: "Équipement · {rate} % par an",
      errorRateTooHigh: "Le taux annuel ne peut pas dépasser 100 %.",
      rateHint: "Ou un taux annuel (facultatif, ex. 15 %). S'il est rempli, il remplace les années.",
      percentPerYear: "% par an",
      paidOn: "Payé le {date}",
      toPayBefore: "À payer avant le {date}",
      closedMonthLocked: "Mois clôturé · verrouillé",
      notCountedInCosts: "Non compté dans les coûts d'activité",
      allocationFormat: "{name} {percent}% · {amount} MAD",
      loadingMore: "Chargement de plus de dépenses...",

      // ExpenseManager
      noPermissionExpenses: "Vous n'avez pas la permission de voir les Dépenses.",

      // AddCategoryInput
      categoryPlaceholder: "ex. Nettoyage",
      accountTypeLabel: "De quel type de dépense s'agit-il ?",
      vatRateLabel: "Taux de TVA habituel ?",
      behaviorLabel: "Fixe ou variable ?",
      addButton: "Ajouter",

      // AddOptionInput
      addOptionAdd: "Ajouter",
      addOptionCancel: "Annuler",

      // CostAllocationFields
      whichActivityLabel: "Quelle activité ?",
      splitCostLabel: "Répartir le coût (le total doit être 100 %)",
      splitTotal: "Total : {total}%",
      excludedMessage: "Ce montant reste en comptabilité générale mais n'est pas compté dans le coût de vos activités.",
      addActivityButton: "+ Ajouter une activité",
      addActivityPlaceholder: "ex. Livraison, Atelier",

      // EquipmentFields
      equipmentInfo: "L'équipement n'est pas une dépense : c'est un <strong>immobilisation</strong> (amortissable). Son coût est réparti sur les années d'utilisation (amortissement).",
      equipmentTypeLabel: "Quel type d'équipement ?",
      usefulLifeLabel: "Combien d'années l'utiliserez-vous ?",
      yearsUnit: "ans",
      yearlyDepreciation: "Environ {amount} MAD de coût par an.",

      // SplitRow
      madSuffix: "MAD",
      percentSign: "%",

      // expenseOptions - French translations
      catRent: "Loyer",
      catElectricityWater: "Électricité & eau",
      catInternetPhone: "Internet & téléphone",
      catDelivery: "Livraison",
      catAdvertising: "Publicité",
      catRepairs: "Réparations",
      catBankFees: "Frais bancaires",
      catSalaries: "Salaires",
      catInsurance: "Assurance",
      catOther: "Autre",

      accRent: "Loyer",
      accWaterElectricity: "Eau & électricité",
      accPhoneInternet: "Téléphone & internet",
      accTransportDelivery: "Transport & livraison",
      accAdvertising: "Publicité",
      accRepairsMaintenance: "Réparations & maintenance",
      accInsurance: "Assurance",
      accBankFees: "Frais bancaires",
      accStaff: "Personnel",
      accFinesPenalties: "Amendes & pénalités",
      accOther: "Autre",
      accRawMaterials: "Matières premières",
      accConsumableSupplies: "Fournitures consommables",
      accPackaging: "Emballage",

      kindExpense: "Une dépense (loyer, factures, services...)",
      kindEquipment: "Équipement (conservé plus d'un an)",

      equipComputerIT: "Informatique & IT",
      equipFurniture: "Mobilier",
      equipOfficeEquipment: "Équipement de bureau",
      equipToolsMachines: "Outils & machines",
      equipVehicle: "Véhicule",
      equipShopFittings: "Agencement de magasin",

      yes: "Oui",
      no: "Non",

      statusPaid: "Oui, payé",
      statusUnpaid: "Pas encore",

      methodCash: "Espèces",
      methodCard: "Carte",
      methodTransfer: "Virement",
      methodCheck: "Chèque",

      behaviorFixed: "Fixe (identique chaque mois)",
      behaviorVariable: "Variable (change selon l'activité)",

      chargeDirect: "Une seule activité",
      chargeIndirect: "Partagé entre activités",
      chargeExcluded: "Pas un coût d'activité (ex. amendes)",

      // Employees page
      pageEmployeesTitle: "Employés",
      pageEmployeesSubtitle: "Gérez votre équipe et les informations des employés ainsi que les accès de chacun.",
      inviteEmployeeButton: "Inviter un employé",
      accessDeniedEmployees: "Seul l'administrateur de l'organisation peut gérer les employés et les permissions de rôles.",

      // Expenses page
      pageExpensesTitle: "Dépenses",
      pageExpensesSubtitle: "Enregistrez et catégorisez tout ce que votre entreprise dépense.",
    },
  },
  es: {
    empExp: {
      // EmployeeTable
      team: "Equipo",
      membersCount: "{count} miembros",
      tableEmployee: "Empleado",
      tableRole: "Rol",
      tableEmail: "Correo",
      tableStatus: "Estado",
      tableActions: "Acciones",
      loadingEmployees: "Cargando empleados...",
      couldNotLoadEmployees: "No se pudieron cargar los empleados",
      employeeRemoved: "Empleado eliminado",
      couldNotRemoveEmployee: "No se pudo eliminar al empleado",
      removeEmployeeTitle: "Eliminar empleado",
      removeEmployeeDesc: "¿Estás seguro de que quieres eliminar a <strong>{name}</strong>? Esta acción no se puede deshacer.",
      removeConfirm: "Eliminar",
      noEmployeeFound: "No se encontró ningún empleado.",

      // InviteEmployeeModal
      inviteEmployeeTitle: "Invitar empleado",
      inviteEmployeeSubtitle: "Enviar una invitación para unirte a tu espacio de trabajo SellerFlow.",
      invitationSent: "¡Invitación enviada!",
      invitationSentDesc: "Invitación enviada con éxito a {email}!",
      done: "Listo",
      emailAddressLabel: "Correo electrónico",
      emailPlaceholder: "empleado@empresa.com",
      roleLabel: "Rol",
      selectRole: "Seleccionar un rol",
      roleManager: "Gerente",
      roleCashier: "Cajero",
      roleAccountant: "Contador",
      errorEnterEmail: "Por favor ingresa el correo del empleado",
      errorSelectRole: "Por favor selecciona un rol",
      sending: "Enviando...",
      sendInvitation: "Enviar invitación",
      cancel: "Cancelar",

      // PermissionTable
      permissionTitle: "Permiso",
      permissionSubtitle: "Lo que el rol {role} puede hacer",
      sectionHeader: "Secciones",
      failedFetchPermission: "Error al obtener los permisos",
      failedSavePermission: "Error al guardar los permisos",
      actionCreate: "Crear",
      actionDelete: "Eliminar",
      actionEdit: "Editar",
      actionView: "Ver",
      loadingPermissions: "Cargando permisos...",
      noChangesToSave: "No hay cambios para guardar",
      permissionsUpdated: "Permisos actualizados con éxito",
      saving: "Guardando...",
      saveChanges: "Guardar cambios",

      // RemoveOrgButton
      removeOrgButton: "Eliminar organización",
      checkingAccess: "Verificando acceso...",
      removeOrgTitle: "Eliminar organización",
      removeOrgDesc: "¿Eliminar definitivamente <strong>{name}</strong>? Todos perderán el acceso a este espacio de trabajo.",
      removeOrgConfirm: "Eliminar organización",
      keepOrg: "Mantener organización",
      couldNotCheckRemove: "No se pudo verificar si puedes eliminar esta organización",
      onlyOwnerCanRemove: "Solo el propietario de la organización con rol admin puede eliminarla",
      couldNotRemoveOrg: "No se pudo eliminar la organización",

      // ExpenseForm
      editExpenseTitle: "Editar gasto",
      addExpenseTitle: "Agregar gasto",
      cancelEdit: "Cancelar edición",
      sectionWhatPaidFor: "¿Por qué pagaste?",
      sectionHowMuch: "¿Cuánto?",
      hintAmountVat: "Monto sin IVA (HT), luego la tasa de IVA.",
      vatPreview: "IVA: {vat} MAD · Total TTC: {ttc} MAD",
      vatDeductibleLabel: "¿Puedes recuperar este IVA? (deducible)",
      sectionWhen: "¿Cuándo?",
      sectionIsPaid: "¿Está pagado?",
      howLabel: "¿Cómo?",
      payBeforeLabel: "Pagar antes de:",
      sectionCostKind: "¿Qué tipo de costo es?",
      sectionCostFor: "¿Para quién es este costo?",
      hintActivityUses: "Qué actividad de tu tienda lo usa.",
      hideDetails: "Ocultar detalles",
      moreDetails: "Más detalles (opcional)",
      receiptPlaceholder: "Nº de recibo / factura",
      noSupplierOption: "Sin proveedor",
      addSupplierButton: "+ Agregar proveedor",
      supplierPlaceholder: "ej. Lydec",
      notePlaceholder: "Nota (ej. Alquiler noviembre)",
      errorChooseCategory: "Elige por qué pagaste.",
      errorEnterUsefulLife: "Ingresa cuántos años usarás el equipo.",
      errorAmountPositive: "Ingresa un monto mayor a 0.",
      errorVatDeductible: "Di si puedes recuperar este IVA.",
      errorDueDate: "Elige la fecha límite de pago.",
      errorChooseActivity: "Elige la actividad para este costo.",
      errorSplitTotal: "La distribución debe totalizar 100 % (ahora {total} %).",
      toastSaved: "Guardado: {name}   {amount} MAD",
      toastUpdated: "Actualizado: {name}   {amount} MAD",
      serverNotReachable: "El servidor no es accesible.",
      errorLoadCategories: "No se pudieron cargar tus categorías.",
      errorLoadActivities: "No se pudieron cargar tus actividades.",
      errorLoadSuppliers: "No se pudieron cargar tus proveedores.",
      errorCategoryExists: "Esta categoría ya existe.",
      errorAddCategory: "No se pudo agregar la categoría.",
      errorActivityExists: "Esta actividad ya existe.",
      errorAddActivity: "No se pudo agregar la actividad.",
      errorAddSupplier: "No se pudo agregar el proveedor.",
      errorSaveExpense: "No se pudo guardar el gasto.",

      // ExpenseList
      expensesEntered: "Gastos registrados",
      expensesSubtitle: "Los más recientes primero, según los filtros elegidos.",
      loadingExpenses: "Cargando tus gastos...",
      noExpensesYet: "Aún no hay gastos. Completa el formulario para agregar uno.",
      equipmentBadge: "Equipo · {years} años",
      equipmentBadgeRate: "Equipo · {rate} % por año",
      errorRateTooHigh: "La tasa anual no puede superar el 100 %.",
      rateHint: "O una tasa anual (opcional, ej. 15 %). Si la introduces, reemplaza los años.",
      percentPerYear: "% por año",
      paidOn: "Pagado el {date}",
      toPayBefore: "Pagar antes del {date}",
      closedMonthLocked: "Mes cerrado · bloqueado",
      notCountedInCosts: "No contado en costos de actividad",
      allocationFormat: "{name} {percent}% · {amount} MAD",
      loadingMore: "Cargando más...",

      // ExpenseManager
      noPermissionExpenses: "No tienes permiso para ver los Gastos.",

      // AddCategoryInput
      categoryPlaceholder: "ej. Limpieza",
      accountTypeLabel: "¿De qué tipo de gasto se trata?",
      vatRateLabel: "¿Tasa de IVA habitual?",
      behaviorLabel: "¿Fijo o variable?",
      addButton: "Agregar",

      // AddOptionInput
      addOptionAdd: "Agregar",
      addOptionCancel: "Cancelar",

      // CostAllocationFields
      whichActivityLabel: "¿Qué actividad?",
      splitCostLabel: "Repartir el costo (el total debe ser 100 %)",
      splitTotal: "Total: {total}%",
      excludedMessage: "Este monto queda en contabilidad general pero no se cuenta en el costo de tus actividades.",
      addActivityButton: "+ Agregar actividad",
      addActivityPlaceholder: "ej. Entrega, Taller",

      // EquipmentFields
      equipmentInfo: "El equipo no es un gasto: es un <strong>activo</strong> (inmovilización). Su costo se reparte en los años de uso (amortización).",
      equipmentTypeLabel: "¿Qué tipo de equipo?",
      usefulLifeLabel: "¿Cuántos años lo usarás?",
      yearsUnit: "años",
      yearlyDepreciation: "Unos {amount} MAD de costo por año.",

      // SplitRow
      madSuffix: "MAD",
      percentSign: "%",

      // expenseOptions - Spanish translations
      catRent: "Alquiler",
      catElectricityWater: "Electricidad y agua",
      catInternetPhone: "Internet y teléfono",
      catDelivery: "Entrega",
      catAdvertising: "Publicidad",
      catRepairs: "Reparaciones",
      catBankFees: "Comisiones bancarias",
      catSalaries: "Salarios",
      catInsurance: "Seguro",
      catOther: "Otro",

      accRent: "Alquiler",
      accWaterElectricity: "Agua y electricidad",
      accPhoneInternet: "Teléfono e internet",
      accTransportDelivery: "Transporte y entrega",
      accAdvertising: "Publicidad",
      accRepairsMaintenance: "Reparaciones y mantenimiento",
      accInsurance: "Seguro",
      accBankFees: "Comisiones bancarias",
      accStaff: "Personal",
      accFinesPenalties: "Multas y penalizaciones",
      accOther: "Otro",
      accRawMaterials: "Materias primas",
      accConsumableSupplies: "Suministros consumibles",
      accPackaging: "Embalaje",

      kindExpense: "Un gasto (alquiler, facturas, servicios...)",
      kindEquipment: "Equipo (conservado más de un año)",

      equipComputerIT: "Informática e IT",
      equipFurniture: "Muebles",
      equipOfficeEquipment: "Equipo de oficina",
      equipToolsMachines: "Herramientas y máquinas",
      equipVehicle: "Vehículo",
      equipShopFittings: "Equipamiento de tienda",

      yes: "Sí",
      no: "No",

      statusPaid: "Sí, pagado",
      statusUnpaid: "Aún no",

      methodCash: "Efectivo",
      methodCard: "Tarjeta",
      methodTransfer: "Transferencia",
      methodCheck: "Cheque",

      behaviorFixed: "Fijo (igual cada mes)",
      behaviorVariable: "Variable (cambia con la actividad)",

      chargeDirect: "Una sola actividad",
      chargeIndirect: "Compartido entre actividades",
      chargeExcluded: "No es un costo de negocio (ej. multas)",

      // Employees page
      pageEmployeesTitle: "Empleados",
      pageEmployeesSubtitle: "Gestiona tu equipo y la información de los empleados y lo que cada persona puede acceder.",
      inviteEmployeeButton: "Invitar empleado",
      accessDeniedEmployees: "Solo el administrador de la organización puede gestionar empleados y permisos de roles.",

      // Expenses page
      pageExpensesTitle: "Gastos",
      pageExpensesSubtitle: "Registra y categoriza todo lo que gasta tu negocio.",
    },
  },
};