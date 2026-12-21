/*!
 * schedule-timeline-card v1.0.0
 * Card customizado para entidades `schedule` do Home Assistant.
 * Modos: simple | next | calendar
 */

const CARD_VERSION = "1.3.0";
const ACCESS_DOMAIN = "schedule_timeline_access";
const DAY_KEYS = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"];
const EDIT_DAY_KEYS = ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"];
const STEP_MINUTES = 5;
const MANAGED_AUTOMATION_MARKER = "schedule-timeline-card:managed";
const REFETCH_MS = 5 * 60 * 1000;
const TICK_MS = 30 * 1000;
const AFTER_TAP_WINDOW_MS = 15 * 60 * 1000;
const AFTER_TAP_REFETCH_MS = 5 * 1000;

// Keep every user-facing string here. English is the fallback language.
// TRANSLATIONS.md explains how to add a language and how to verify it.
const DEFAULT_LANGUAGE = "en";
const TRANSLATIONS = {
  en: {
    on: "On",
    off: "Off",
    unavailable: "Unavailable",
    nextOnToday: "Turns on at {time}",
    nextOffToday: "Turns off at {time}",
    nextOnTomorrow: "Turns on tomorrow at {time}",
    nextOffTomorrow: "Turns off tomorrow at {time}",
    nextOnDate: "Turns on {date} at {time}",
    nextOffDate: "Turns off {date} at {time}",
    countdown: "in {duration}",
    now: "Now",
    noNext: "No upcoming event",
    loading: "Loading schedule\u2026",
    noConfig: "Schedule not found. Schedules defined in YAML are not exposed by the helper API.",
    missing: "Entity not found:",
    configRequired: "Define 'entity' (for example: schedule.irrigation)",
    minuteShort: "min",
    hourShort: "h",
    dayShort: "d",
    editorLanguage: "Language",
    editorLanguageAuto: "Automatic (Home Assistant)",
    editorEntity: "Entity (schedule)",
    editorName: "Name (optional)",
    editorIcon: "Icon (on)",
    editorIconOff: "Icon (off)",
    editorMode: "Mode",
    editorDays: "Days shown",
    editorStartHour: "Start hour",
    editorEndHour: "End hour",
    editorShowIcon: "Show icon",
    editorShowNext: "Show next event",
    editorShowNowMarker: "Show current-time marker",
    editorShowTotal: "Show daily total",
    editorShowLegend: "Show legend",
    editorOnColor: "On color (CSS)",
    editorNowColor: "Marker color (CSS)",
    editorModeSimple: "Simple (on/off)",
    editorModeNext: "Next event",
    editorModeCalendar: "Calendar",
    editorManageSchedule: "Enable schedule management",
    editorTarget: "Devices to switch",
    createScheduleTitle: "Create a schedule helper",
    createScheduleName: "Schedule name",
    createScheduleIcon: "Icon (optional)",
    createScheduleButton: "Create and select",
    createScheduleNameRequired: "Enter a schedule name.",
    createScheduleCreated: "Schedule helper created.",
    automationId: "Managed automation: {id}",
    automationActive: "Device control is active.",
    automationMissing: "Device control will be created when the schedule is saved.",
    automationConflict: "The automation ID is already used by an automation not managed by this card.",
    automationRemove: "Remove device control",
    automationRemoveConfirm: "Turn off the previous targets and remove the managed automation?",
    automationRemoved: "Device control removed.",
    managementAdminOnly: "Only Home Assistant administrators can edit schedules and device control.",
    sharedTitle: "Schedule sharing",
    sharedWho: "Who can edit the times?",
    sharedAdmins: "Administrators only",
    sharedUsers: "Selected users",
    sharedAll: "All signed-in users",
    sharedSaveAccess: "Save permissions",
    sharedAccessSaved: "Permissions saved.",
    sharedNoUsers: "No eligible users.",
    sharedLoading: "Loading permissions\u2026",
    sharedIntegrationRequired: "The companion integration is required to share a schedule.",
    sharedCopy: "Copy as shared schedule",
    sharedCopyHint: "Create a shared copy so you can grant permission to edit its hours.",
    sharedMigrationHint: "Use the shared entity in automations that should follow this plan.",
    sharedNoAccess: "You do not have permission to change these times.",
    sharedUnavailable: "The shared schedule could not be loaded.",
    manageEdit: "Edit schedule",
    manageSave: "Save schedule",
    manageCancel: "Cancel",
    manageAdd: "Add period",
    manageDelete: "Delete",
    manageCopyWeekdays: "Copy to weekdays",
    manageCopyWeekend: "Copy to weekend",
    manageCopyAll: "Copy to every day",
    manageStart: "Start",
    manageEnd: "End",
    manageNoSchedule: "The schedule is still loading.",
    manageYamlUnsupported: "YAML schedules can be displayed but cannot be edited here.",
    manageUnsaved: "Unsaved changes",
    manageNoChanges: "No changes yet",
    manageSaved: "Schedule and device control saved.",
    manageScheduleOnlySaved: "Schedule saved.",
    manageConflict: "This schedule changed elsewhere. Reload it before saving your changes.",
    manageReload: "Reload schedule",
    manageInvalid: "The periods must be valid, non-overlapping five-minute ranges.",
    manageScheduleSavedControlFailed: "The schedule was saved, but device control failed: {error}",
    manageOwnershipError: "Refusing to overwrite an automation that is not managed by this card.",
    manageTargetInvalid: "The selected Home Assistant target is invalid.",
    manageAddUnavailable: "There is no free time left on this day.",
    cardDescription: "Shows schedule entities as a state, next event, or daily timeline.",
  },
  de: {
    on: "Ein",
    off: "Aus",
    unavailable: "Nicht verf\u00fcgbar",
    nextOnToday: "Schaltet um {time} ein",
    nextOffToday: "Schaltet um {time} aus",
    nextOnTomorrow: "Schaltet morgen um {time} ein",
    nextOffTomorrow: "Schaltet morgen um {time} aus",
    nextOnDate: "Schaltet am {date} um {time} ein",
    nextOffDate: "Schaltet am {date} um {time} aus",
    countdown: "in {duration}",
    now: "Jetzt",
    noNext: "Kein bevorstehendes Ereignis",
    loading: "Zeitplan wird geladen\u2026",
    noConfig: "Zeitplan nicht gefunden. In YAML definierte Zeitpl\u00e4ne werden von der Helper-API nicht bereitgestellt.",
    missing: "Entit\u00e4t nicht gefunden:",
    configRequired: "'entity' angeben (zum Beispiel: schedule.bewaesserung)",
    minuteShort: "min",
    hourShort: "h",
    dayShort: "T",
    editorLanguage: "Sprache",
    editorLanguageAuto: "Automatisch (Home Assistant)",
    editorEntity: "Entit\u00e4t (schedule)",
    editorName: "Name (optional)",
    editorIcon: "Symbol (ein)",
    editorIconOff: "Symbol (aus)",
    editorMode: "Modus",
    editorDays: "Angezeigte Tage",
    editorStartHour: "Startstunde",
    editorEndHour: "Endstunde",
    editorShowIcon: "Symbol anzeigen",
    editorShowNext: "N\u00e4chstes Ereignis anzeigen",
    editorShowNowMarker: "Markierung f\u00fcr aktuelle Zeit",
    editorShowTotal: "Tagessumme anzeigen",
    editorShowLegend: "Legende anzeigen",
    editorOnColor: "Farbe f\u00fcr Ein-Zeiten (CSS)",
    editorNowColor: "Farbe der Zeitmarkierung (CSS)",
    editorModeSimple: "Einfach (ein/aus)",
    editorModeNext: "N\u00e4chstes Ereignis",
    editorModeCalendar: "Kalender",
    editorManageSchedule: "Zeitplanverwaltung aktivieren",
    editorTarget: "Zu schaltende Ger\u00e4te",
    createScheduleTitle: "Zeitplan-Helper erstellen",
    createScheduleName: "Name des Zeitplans",
    createScheduleIcon: "Symbol (optional)",
    createScheduleButton: "Erstellen und ausw\u00e4hlen",
    createScheduleNameRequired: "Bitte einen Namen f\u00fcr den Zeitplan eingeben.",
    createScheduleCreated: "Zeitplan-Helper wurde erstellt.",
    automationId: "Verwaltete Automation: {id}",
    automationActive: "Die Ger\u00e4testeuerung ist aktiv.",
    automationMissing: "Die Ger\u00e4testeuerung wird beim Speichern des Zeitplans erstellt.",
    automationConflict: "Die Automations-ID wird bereits von einer fremden Automation verwendet.",
    automationRemove: "Ger\u00e4testeuerung entfernen",
    automationRemoveConfirm: "Bisherige Ziele ausschalten und die verwaltete Automation entfernen?",
    automationRemoved: "Ger\u00e4testeuerung wurde entfernt.",
    managementAdminOnly: "Nur Home-Assistant-Administratoren k\u00f6nnen Zeitpl\u00e4ne und Ger\u00e4testeuerung bearbeiten.",
    sharedTitle: "Zeitplanfreigabe",
    sharedWho: "Wer darf die Schaltzeiten \u00e4ndern?",
    sharedAdmins: "Nur Administratoren",
    sharedUsers: "Ausgew\u00e4hlte Nutzer",
    sharedAll: "Alle angemeldeten Nutzer",
    sharedSaveAccess: "Freigabe speichern",
    sharedAccessSaved: "Freigabe gespeichert.",
    sharedNoUsers: "Keine berechtigten Nutzer verf\u00fcgbar.",
    sharedLoading: "Freigabe wird geladen\u2026",
    sharedIntegrationRequired: "Zum Freigeben eines Plans brauchst du die Zusatzintegration.",
    sharedCopy: "Als freigegebenen Plan kopieren",
    sharedCopyHint: "Erstelle eine Kopie, um Nutzern die Schaltzeiten zur Bearbeitung freizugeben.",
    sharedMigrationHint: "Verwende die freigegebene Entit\u00e4t in Automationen, die diesem Plan folgen sollen.",
    sharedNoAccess: "Du darfst die Schaltzeiten dieses Plans nicht \u00e4ndern.",
    sharedUnavailable: "Der freigegebene Zeitplan konnte nicht geladen werden.",
    manageEdit: "Zeitplan bearbeiten",
    manageSave: "Zeitplan speichern",
    manageCancel: "Abbrechen",
    manageAdd: "Zeitraum hinzuf\u00fcgen",
    manageDelete: "L\u00f6schen",
    manageCopyWeekdays: "Auf Werktage kopieren",
    manageCopyWeekend: "Auf Wochenende kopieren",
    manageCopyAll: "Auf alle Tage kopieren",
    manageStart: "Beginn",
    manageEnd: "Ende",
    manageNoSchedule: "Der Zeitplan wird noch geladen.",
    manageYamlUnsupported: "YAML-Zeitpl\u00e4ne k\u00f6nnen angezeigt, hier aber nicht bearbeitet werden.",
    manageUnsaved: "Nicht gespeicherte \u00c4nderungen",
    manageNoChanges: "Noch keine \u00c4nderungen",
    manageSaved: "Zeitplan und Ger\u00e4testeuerung wurden gespeichert.",
    manageScheduleOnlySaved: "Zeitplan gespeichert.",
    manageConflict: "Dieser Zeitplan wurde an anderer Stelle ge\u00e4ndert. Vor dem Speichern neu laden.",
    manageReload: "Zeitplan neu laden",
    manageInvalid: "Zeitr\u00e4ume m\u00fcssen g\u00fcltig, \u00fcberschneidungsfrei und im F\u00fcnf-Minuten-Raster sein.",
    manageScheduleSavedControlFailed: "Der Zeitplan wurde gespeichert, aber die Ger\u00e4testeuerung ist fehlgeschlagen: {error}",
    manageOwnershipError: "Eine nicht von dieser Card verwaltete Automation wird nicht \u00fcberschrieben.",
    manageTargetInvalid: "Das ausgew\u00e4hlte Home-Assistant-Ziel ist ung\u00fcltig.",
    manageAddUnavailable: "An diesem Tag ist kein freier Zeitraum mehr vorhanden.",
    cardDescription: "Zeigt Zeitplan-Entit\u00e4ten als Status, n\u00e4chstes Ereignis oder Tageszeitleiste an.",
  },
  fr: {
    on: "Activ\u00e9",
    off: "D\u00e9sactiv\u00e9",
    unavailable: "Indisponible",
    nextOnToday: "S\u2019active \u00e0 {time}",
    nextOffToday: "Se d\u00e9sactive \u00e0 {time}",
    nextOnTomorrow: "S\u2019active demain \u00e0 {time}",
    nextOffTomorrow: "Se d\u00e9sactive demain \u00e0 {time}",
    nextOnDate: "S\u2019active {date} \u00e0 {time}",
    nextOffDate: "Se d\u00e9sactive {date} \u00e0 {time}",
    countdown: "dans {duration}",
    now: "Maintenant",
    noNext: "Aucun \u00e9v\u00e9nement \u00e0 venir",
    loading: "Chargement du planning\u2026",
    noConfig: "Planning introuvable. Les plannings d\u00e9finis en YAML ne sont pas expos\u00e9s par l\u2019API des helpers.",
    missing: "Entit\u00e9 introuvable :",
    configRequired: "D\u00e9finissez 'entity' (par exemple : schedule.arrosage)",
    minuteShort: "min",
    hourShort: "h",
    dayShort: "j",
    editorLanguage: "Langue",
    editorLanguageAuto: "Automatique (Home Assistant)",
    editorEntity: "Entit\u00e9 (schedule)",
    editorName: "Nom (facultatif)",
    editorIcon: "Ic\u00f4ne (activ\u00e9)",
    editorIconOff: "Ic\u00f4ne (d\u00e9sactiv\u00e9)",
    editorMode: "Mode",
    editorDays: "Jours affich\u00e9s",
    editorStartHour: "Heure de d\u00e9but",
    editorEndHour: "Heure de fin",
    editorShowIcon: "Afficher l\u2019ic\u00f4ne",
    editorShowNext: "Afficher le prochain \u00e9v\u00e9nement",
    editorShowNowMarker: "Afficher le rep\u00e8re de l\u2019heure actuelle",
    editorShowTotal: "Afficher le total quotidien",
    editorShowLegend: "Afficher la l\u00e9gende",
    editorOnColor: "Couleur des p\u00e9riodes actives (CSS)",
    editorNowColor: "Couleur du rep\u00e8re (CSS)",
    editorModeSimple: "Simple (activ\u00e9/d\u00e9sactiv\u00e9)",
    editorModeNext: "Prochain \u00e9v\u00e9nement",
    editorModeCalendar: "Calendrier",
    editorManageSchedule: "Activer la gestion du planning",
    editorTarget: "Appareils \u00e0 commuter",
    createScheduleTitle: "Cr\u00e9er un planning",
    createScheduleName: "Nom du planning",
    createScheduleIcon: "Ic\u00f4ne (facultatif)",
    createScheduleButton: "Cr\u00e9er et s\u00e9lectionner",
    createScheduleNameRequired: "Saisissez un nom de planning.",
    createScheduleCreated: "Planning cr\u00e9\u00e9.",
    automationId: "Automatisation g\u00e9r\u00e9e : {id}",
    automationActive: "Le contr\u00f4le des appareils est actif.",
    automationMissing: "Le contr\u00f4le sera cr\u00e9\u00e9 lors de l\u2019enregistrement du planning.",
    automationConflict: "Cet identifiant est d\u00e9j\u00e0 utilis\u00e9 par une automatisation non g\u00e9r\u00e9e par cette carte.",
    automationRemove: "Supprimer le contr\u00f4le des appareils",
    automationRemoveConfirm: "\u00c9teindre les anciennes cibles et supprimer l\u2019automatisation g\u00e9r\u00e9e ?",
    automationRemoved: "Contr\u00f4le des appareils supprim\u00e9.",
    managementAdminOnly: "Seuls les administrateurs Home Assistant peuvent modifier le planning et le contr\u00f4le.",
    sharedTitle: "Partage du planning",
    sharedWho: "Qui peut modifier les horaires ?",
    sharedAdmins: "Administrateurs uniquement",
    sharedUsers: "Utilisateurs s\u00e9lectionn\u00e9s",
    sharedAll: "Tous les utilisateurs connect\u00e9s",
    sharedSaveAccess: "Enregistrer les autorisations",
    sharedAccessSaved: "Autorisations enregistr\u00e9es.",
    sharedNoUsers: "Aucun utilisateur \u00e9ligible.",
    sharedLoading: "Chargement des autorisations\u2026",
    sharedIntegrationRequired: "Installez l\u2019int\u00e9gration compl\u00e9mentaire pour partager un planning.",
    sharedCopy: "Copier comme planning partag\u00e9",
    sharedCopyHint: "Cr\u00e9ez une copie partag\u00e9e pour autoriser la modification des horaires.",
    sharedMigrationHint: "Utilisez l\u2019entit\u00e9 partag\u00e9e dans les automatisations qui suivent ce planning.",
    sharedNoAccess: "Vous n\u2019\u00eates pas autoris\u00e9 \u00e0 modifier ces horaires.",
    sharedUnavailable: "Impossible de charger le planning partag\u00e9.",
    manageEdit: "Modifier le planning",
    manageSave: "Enregistrer le planning",
    manageCancel: "Annuler",
    manageAdd: "Ajouter une p\u00e9riode",
    manageDelete: "Supprimer",
    manageCopyWeekdays: "Copier vers les jours ouvr\u00e9s",
    manageCopyWeekend: "Copier vers le week-end",
    manageCopyAll: "Copier vers tous les jours",
    manageStart: "D\u00e9but",
    manageEnd: "Fin",
    manageNoSchedule: "Le planning est encore en cours de chargement.",
    manageYamlUnsupported: "Les plannings YAML peuvent \u00eatre affich\u00e9s mais pas modifi\u00e9s ici.",
    manageUnsaved: "Modifications non enregistr\u00e9es",
    manageNoChanges: "Aucune modification",
    manageSaved: "Planning et contr\u00f4le des appareils enregistr\u00e9s.",
    manageScheduleOnlySaved: "Planning enregistr\u00e9.",
    manageConflict: "Ce planning a \u00e9t\u00e9 modifi\u00e9 ailleurs. Rechargez-le avant d\u2019enregistrer.",
    manageReload: "Recharger le planning",
    manageInvalid: "Les p\u00e9riodes doivent \u00eatre valides, sans chevauchement et par pas de cinq minutes.",
    manageScheduleSavedControlFailed: "Le planning a \u00e9t\u00e9 enregistr\u00e9, mais le contr\u00f4le a \u00e9chou\u00e9 : {error}",
    manageOwnershipError: "Une automatisation non g\u00e9r\u00e9e par cette carte ne sera pas remplac\u00e9e.",
    manageTargetInvalid: "La cible Home Assistant s\u00e9lectionn\u00e9e n\u2019est pas valide.",
    manageAddUnavailable: "Il ne reste aucune p\u00e9riode libre ce jour-l\u00e0.",
    cardDescription: "Affiche les entit\u00e9s de planning sous forme d\u2019\u00e9tat, de prochain \u00e9v\u00e9nement ou de chronologie quotidienne.",
  },
  es: {
    on: "Encendido",
    off: "Apagado",
    unavailable: "No disponible",
    nextOnToday: "Se enciende a las {time}",
    nextOffToday: "Se apaga a las {time}",
    nextOnTomorrow: "Se enciende ma\u00f1ana a las {time}",
    nextOffTomorrow: "Se apaga ma\u00f1ana a las {time}",
    nextOnDate: "Se enciende el {date} a las {time}",
    nextOffDate: "Se apaga el {date} a las {time}",
    countdown: "en {duration}",
    now: "Ahora",
    noNext: "No hay pr\u00f3ximos eventos",
    loading: "Cargando horario\u2026",
    noConfig: "No se encontr\u00f3 el horario. Los horarios definidos en YAML no se exponen mediante la API de helpers.",
    missing: "Entidad no encontrada:",
    configRequired: "Define 'entity' (por ejemplo: schedule.riego)",
    minuteShort: "min",
    hourShort: "h",
    dayShort: "d",
    editorLanguage: "Idioma",
    editorLanguageAuto: "Autom\u00e1tico (Home Assistant)",
    editorEntity: "Entidad (schedule)",
    editorName: "Nombre (opcional)",
    editorIcon: "Icono (encendido)",
    editorIconOff: "Icono (apagado)",
    editorMode: "Modo",
    editorDays: "D\u00edas mostrados",
    editorStartHour: "Hora de inicio",
    editorEndHour: "Hora de fin",
    editorShowIcon: "Mostrar icono",
    editorShowNext: "Mostrar pr\u00f3ximo evento",
    editorShowNowMarker: "Mostrar marcador de hora actual",
    editorShowTotal: "Mostrar total diario",
    editorShowLegend: "Mostrar leyenda",
    editorOnColor: "Color de los periodos activos (CSS)",
    editorNowColor: "Color del marcador (CSS)",
    editorModeSimple: "Simple (encendido/apagado)",
    editorModeNext: "Pr\u00f3ximo evento",
    editorModeCalendar: "Calendario",
    editorManageSchedule: "Activar la gesti\u00f3n del horario",
    editorTarget: "Dispositivos que se controlar\u00e1n",
    createScheduleTitle: "Crear un horario",
    createScheduleName: "Nombre del horario",
    createScheduleIcon: "Icono (opcional)",
    createScheduleButton: "Crear y seleccionar",
    createScheduleNameRequired: "Introduce un nombre para el horario.",
    createScheduleCreated: "Horario creado.",
    automationId: "Automatizaci\u00f3n gestionada: {id}",
    automationActive: "El control de dispositivos est\u00e1 activo.",
    automationMissing: "El control se crear\u00e1 al guardar el horario.",
    automationConflict: "El identificador ya pertenece a una automatizaci\u00f3n no gestionada por esta tarjeta.",
    automationRemove: "Eliminar control de dispositivos",
    automationRemoveConfirm: "\u00bfApagar los destinos anteriores y eliminar la automatizaci\u00f3n gestionada?",
    automationRemoved: "Control de dispositivos eliminado.",
    managementAdminOnly: "Solo los administradores de Home Assistant pueden editar horarios y el control.",
    sharedTitle: "Compartir horario",
    sharedWho: "\u00bfQui\u00e9n puede editar las horas?",
    sharedAdmins: "Solo administradores",
    sharedUsers: "Usuarios seleccionados",
    sharedAll: "Todos los usuarios conectados",
    sharedSaveAccess: "Guardar permisos",
    sharedAccessSaved: "Permisos guardados.",
    sharedNoUsers: "No hay usuarios aptos.",
    sharedLoading: "Cargando permisos\u2026",
    sharedIntegrationRequired: "Se requiere la integraci\u00f3n complementaria para compartir un horario.",
    sharedCopy: "Copiar como horario compartido",
    sharedCopyHint: "Crea una copia compartida para permitir la edici\u00f3n de las horas.",
    sharedMigrationHint: "Usa la entidad compartida en las automatizaciones que siguen este horario.",
    sharedNoAccess: "No tienes permiso para cambiar estas horas.",
    sharedUnavailable: "No se pudo cargar el horario compartido.",
    manageEdit: "Editar horario",
    manageSave: "Guardar horario",
    manageCancel: "Cancelar",
    manageAdd: "A\u00f1adir periodo",
    manageDelete: "Eliminar",
    manageCopyWeekdays: "Copiar a d\u00edas laborables",
    manageCopyWeekend: "Copiar al fin de semana",
    manageCopyAll: "Copiar a todos los d\u00edas",
    manageStart: "Inicio",
    manageEnd: "Fin",
    manageNoSchedule: "El horario todav\u00eda se est\u00e1 cargando.",
    manageYamlUnsupported: "Los horarios YAML se pueden mostrar, pero no editar aqu\u00ed.",
    manageUnsaved: "Cambios sin guardar",
    manageNoChanges: "Todav\u00eda no hay cambios",
    manageSaved: "Horario y control de dispositivos guardados.",
    manageScheduleOnlySaved: "Horario guardado.",
    manageConflict: "Este horario cambi\u00f3 en otro lugar. Rec\u00e1rgalo antes de guardar.",
    manageReload: "Recargar horario",
    manageInvalid: "Los periodos deben ser v\u00e1lidos, no solaparse y usar intervalos de cinco minutos.",
    manageScheduleSavedControlFailed: "El horario se guard\u00f3, pero fall\u00f3 el control de dispositivos: {error}",
    manageOwnershipError: "No se sobrescribir\u00e1 una automatizaci\u00f3n que no gestione esta tarjeta.",
    manageTargetInvalid: "El destino de Home Assistant seleccionado no es v\u00e1lido.",
    manageAddUnavailable: "No queda ning\u00fan periodo libre en este d\u00eda.",
    cardDescription: "Muestra entidades de horario como estado, pr\u00f3ximo evento o cronolog\u00eda diaria.",
  },
  pt: {
    on: "Ligado",
    off: "Desligado",
    unavailable: "Indispon\u00edvel",
    nextOnToday: "Liga \u00e0s {time}",
    nextOffToday: "Desliga \u00e0s {time}",
    nextOnTomorrow: "Liga amanh\u00e3 \u00e0s {time}",
    nextOffTomorrow: "Desliga amanh\u00e3 \u00e0s {time}",
    nextOnDate: "Liga {date} \u00e0s {time}",
    nextOffDate: "Desliga {date} \u00e0s {time}",
    countdown: "em {duration}",
    now: "Agora",
    noNext: "Sem pr\u00f3ximo evento",
    loading: "Carregando hor\u00e1rios\u2026",
    noConfig: "Hor\u00e1rios n\u00e3o encontrados. Schedules definidos em YAML n\u00e3o s\u00e3o expostos pela API do helper.",
    missing: "Entidade n\u00e3o encontrada:",
    configRequired: "Defina 'entity' (por exemplo: schedule.irrigacao)",
    minuteShort: "min",
    hourShort: "h",
    dayShort: "d",
    editorLanguage: "Idioma",
    editorLanguageAuto: "Autom\u00e1tico (Home Assistant)",
    editorEntity: "Entidade (schedule)",
    editorName: "Nome (opcional)",
    editorIcon: "\u00cdcone (ligado)",
    editorIconOff: "\u00cdcone (desligado)",
    editorMode: "Modo",
    editorDays: "Dias exibidos",
    editorStartHour: "Hora inicial",
    editorEndHour: "Hora final",
    editorShowIcon: "Mostrar \u00edcone",
    editorShowNext: "Mostrar pr\u00f3ximo evento",
    editorShowNowMarker: "Marcador de agora",
    editorShowTotal: "Total de horas por dia",
    editorShowLegend: "Mostrar legenda",
    editorOnColor: "Cor de ligado (CSS)",
    editorNowColor: "Cor do marcador (CSS)",
    editorModeSimple: "Simples (ligado/desligado)",
    editorModeNext: "Pr\u00f3ximo evento",
    editorModeCalendar: "Calend\u00e1rio",
    editorManageSchedule: "Ativar gerenciamento do hor\u00e1rio",
    editorTarget: "Dispositivos a controlar",
    createScheduleTitle: "Criar um hor\u00e1rio",
    createScheduleName: "Nome do hor\u00e1rio",
    createScheduleIcon: "\u00cdcone (opcional)",
    createScheduleButton: "Criar e selecionar",
    createScheduleNameRequired: "Digite um nome para o hor\u00e1rio.",
    createScheduleCreated: "Hor\u00e1rio criado.",
    automationId: "Automa\u00e7\u00e3o gerenciada: {id}",
    automationActive: "O controle de dispositivos est\u00e1 ativo.",
    automationMissing: "O controle ser\u00e1 criado ao salvar o hor\u00e1rio.",
    automationConflict: "O identificador j\u00e1 pertence a uma automa\u00e7\u00e3o n\u00e3o gerenciada por este cart\u00e3o.",
    automationRemove: "Remover controle de dispositivos",
    automationRemoveConfirm: "Desligar os alvos anteriores e remover a automa\u00e7\u00e3o gerenciada?",
    automationRemoved: "Controle de dispositivos removido.",
    managementAdminOnly: "Somente administradores do Home Assistant podem editar hor\u00e1rios e o controle.",
    sharedTitle: "Compartilhar hor\u00e1rio",
    sharedWho: "Quem pode editar os hor\u00e1rios?",
    sharedAdmins: "Somente administradores",
    sharedUsers: "Usu\u00e1rios selecionados",
    sharedAll: "Todos os usu\u00e1rios conectados",
    sharedSaveAccess: "Salvar permiss\u00f5es",
    sharedAccessSaved: "Permiss\u00f5es salvas.",
    sharedNoUsers: "Nenhum usu\u00e1rio eleg\u00edvel.",
    sharedLoading: "Carregando permiss\u00f5es\u2026",
    sharedIntegrationRequired: "A integra\u00e7\u00e3o complementar \u00e9 necess\u00e1ria para compartilhar um hor\u00e1rio.",
    sharedCopy: "Copiar como hor\u00e1rio compartilhado",
    sharedCopyHint: "Crie uma c\u00f3pia compartilhada para permitir a edi\u00e7\u00e3o dos hor\u00e1rios.",
    sharedMigrationHint: "Use a entidade compartilhada nas automa\u00e7\u00f5es que seguem este hor\u00e1rio.",
    sharedNoAccess: "Voc\u00ea n\u00e3o tem permiss\u00e3o para alterar estes hor\u00e1rios.",
    sharedUnavailable: "N\u00e3o foi poss\u00edvel carregar o hor\u00e1rio compartilhado.",
    manageEdit: "Editar hor\u00e1rio",
    manageSave: "Salvar hor\u00e1rio",
    manageCancel: "Cancelar",
    manageAdd: "Adicionar per\u00edodo",
    manageDelete: "Excluir",
    manageCopyWeekdays: "Copiar para dias \u00fateis",
    manageCopyWeekend: "Copiar para o fim de semana",
    manageCopyAll: "Copiar para todos os dias",
    manageStart: "In\u00edcio",
    manageEnd: "Fim",
    manageNoSchedule: "O hor\u00e1rio ainda est\u00e1 carregando.",
    manageYamlUnsupported: "Hor\u00e1rios YAML podem ser exibidos, mas n\u00e3o editados aqui.",
    manageUnsaved: "Altera\u00e7\u00f5es n\u00e3o salvas",
    manageNoChanges: "Ainda n\u00e3o h\u00e1 altera\u00e7\u00f5es",
    manageSaved: "Hor\u00e1rio e controle de dispositivos salvos.",
    manageScheduleOnlySaved: "Hor\u00e1rio salvo.",
    manageConflict: "Este hor\u00e1rio foi alterado em outro lugar. Recarregue antes de salvar.",
    manageReload: "Recarregar hor\u00e1rio",
    manageInvalid: "Os per\u00edodos devem ser v\u00e1lidos, sem sobreposi\u00e7\u00e3o e em passos de cinco minutos.",
    manageScheduleSavedControlFailed: "O hor\u00e1rio foi salvo, mas o controle de dispositivos falhou: {error}",
    manageOwnershipError: "Uma automa\u00e7\u00e3o n\u00e3o gerenciada por este cart\u00e3o n\u00e3o ser\u00e1 substitu\u00edda.",
    manageTargetInvalid: "O alvo selecionado do Home Assistant \u00e9 inv\u00e1lido.",
    manageAddUnavailable: "N\u00e3o h\u00e1 mais per\u00edodo livre neste dia.",
    cardDescription: "Exibe entidades schedule: estado, pr\u00f3ximo evento e calend\u00e1rio de horas por dia.",
  },
};

const LANGUAGE_NAMES = {
  en: "English",
  de: "Deutsch",
  fr: "Fran\u00e7ais",
  es: "Espa\u00f1ol",
  pt: "Portugu\u00eas",
};

function normalizeLanguage(language) {
  const code = String(language || "").toLowerCase().split(/[-_]/)[0];
  return TRANSLATIONS[code] ? code : DEFAULT_LANGUAGE;
}

function resolveLanguage(config, hass) {
  if (config && config.language && config.language !== "auto") return normalizeLanguage(config.language);
  const browserLanguage = typeof navigator !== "undefined" ? navigator.language : DEFAULT_LANGUAGE;
  return normalizeLanguage((hass && hass.locale && hass.locale.language) || browserLanguage);
}

function translationFor(config, hass) {
  const language = resolveLanguage(config, hass);
  return { ...TRANSLATIONS[DEFAULT_LANGUAGE], ...TRANSLATIONS[language] };
}

function interpolate(template, values) {
  return String(template).replace(/\{(\w+)\}/g, (_, key) => String(values[key] ?? ""));
}

function validateTranslations() {
  const required = Object.keys(TRANSLATIONS[DEFAULT_LANGUAGE]);
  for (const [language, translation] of Object.entries(TRANSLATIONS)) {
    const missing = required.filter((key) => typeof translation[key] !== "string" || !translation[key]);
    const unknown = Object.keys(translation).filter((key) => !required.includes(key));
    if (missing.length || unknown.length) {
      console.warn(
        `[schedule-timeline-card] Translation '${language}' is inconsistent. Missing: ${missing.join(", ") || "none"}; unknown: ${unknown.join(", ") || "none"}.`
      );
    }
  }
}

validateTranslations();

const pad = (n) => String(n).padStart(2, "0");

const esc = (s) =>
  String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

const safeCssColor = (value, fallback) => {
  const color = String(value || "").trim();
  if (!color || /[;{}]/.test(color)) return fallback;
  if (typeof CSS !== "undefined" && typeof CSS.supports === "function") {
    return CSS.supports("color", color) ? color : fallback;
  }
  return /^(#[0-9a-f]{3,8}|[a-z]+|var\(--[a-z0-9_-]+(?:\s*,\s*[^;{}]+)?\))$/i.test(color) ? color : fallback;
};

const clamp = (v, a, b) => {
  const n = Number(v);
  if (Number.isNaN(n)) return a;
  return Math.min(b, Math.max(a, n));
};

const fmtHM = (min) => (min >= 1440 ? "24:00" : `${pad(Math.floor(min / 60))}:${pad(min % 60)}`);

const fmtDuration = (min, t) => {
  const h = Math.floor(min / 60);
  const m = Math.round(min % 60);
  if (h === 0) return `${m} ${t.minuteShort}`;
  return m ? `${h} ${t.hourShort} ${pad(m)} ${t.minuteShort}` : `${h} ${t.hourShort}`;
};

const fmtUntil = (minutes, t) => {
  const m = Math.max(0, Math.round(minutes));
  if (m < 1) return `<1 ${t.minuteShort}`;
  if (m < 60) return `${m} ${t.minuteShort}`;
  if (m < 1440) return `${Math.floor(m / 60)} ${t.hourShort} ${pad(m % 60)} ${t.minuteShort}`;
  return `${Math.floor(m / 1440)} ${t.dayShort} ${Math.floor((m % 1440) / 60)} ${t.hourShort}`;
};

const parseTime = (s) => {
  const [h, m] = String(s).split(":");
  return (parseInt(h, 10) || 0) * 60 + (parseInt(m, 10) || 0);
};

const deepClone = (value) => JSON.parse(JSON.stringify(value));

function parseScheduleTime(value) {
  const match = /^(\d{1,2}):(\d{2})(?::\d{2})?$/.exec(String(value || ""));
  if (!match) return NaN;
  const hour = Number(match[1]);
  const minute = Number(match[2]);
  if (minute > 59 || hour > 24 || (hour === 24 && minute !== 0)) return NaN;
  return hour * 60 + minute;
}

function scheduleTime(minutes) {
  const value = Number(minutes);
  if (!Number.isInteger(value) || value < 0 || value > 1440) throw new Error("Invalid schedule time");
  return fmtHM(value) + ":00";
}

function editableSchedule(schedule) {
  const out = {
    id: String(schedule?.id || ""),
    name: String(schedule?.name || ""),
    ...(schedule?.icon ? { icon: String(schedule.icon) } : {}),
  };
  for (const day of DAY_KEYS) {
    out[day] = (Array.isArray(schedule?.[day]) ? schedule[day] : []).map((period) => ({
      from: scheduleTime(parseScheduleTime(period.from)),
      to: scheduleTime(parseScheduleTime(period.to)),
      ...(period.data && typeof period.data === "object" ? { data: deepClone(period.data) } : {}),
    }));
  }
  validateSchedule(out);
  return out;
}

function validateSchedule(schedule) {
  if (!schedule || typeof schedule !== "object" || !String(schedule.name || "").trim()) {
    throw new Error("Schedule name is required");
  }
  for (const day of DAY_KEYS) {
    const periods = schedule[day];
    if (!Array.isArray(periods)) throw new Error("Invalid day: " + day);
    let previousEnd = -1;
    for (const period of periods) {
      if (!period || typeof period !== "object") throw new Error("Invalid period: " + day);
      const from = parseScheduleTime(period.from);
      const to = parseScheduleTime(period.to);
      if (
        !Number.isInteger(from) ||
        !Number.isInteger(to) ||
        from < 0 ||
        to > 1440 ||
        from >= to ||
        from % STEP_MINUTES ||
        to % STEP_MINUTES ||
        from < previousEnd
      ) {
        throw new Error("Invalid period: " + day);
      }
      if (period.data !== undefined) {
        if (!period.data || typeof period.data !== "object" || Array.isArray(period.data)) {
          throw new Error("Invalid period data: " + day);
        }
        for (const [key, value] of Object.entries(period.data)) {
          if (!key || !["string", "number", "boolean"].includes(typeof value) || (typeof value === "number" && !Number.isFinite(value))) {
            throw new Error("Invalid period data: " + day);
          }
        }
      }
      previousEnd = to;
    }
  }
  return true;
}

function scheduleKey(schedule) {
  if (!schedule) return "";
  const normalized = editableSchedule(schedule);
  return JSON.stringify([
    normalized.name,
    normalized.icon || "",
    ...DAY_KEYS.map((day) =>
      normalized[day].map((period) => [
        period.from,
        period.to,
        period.data
          ? Object.fromEntries(Object.entries(period.data).sort(([a], [b]) => a.localeCompare(b)))
          : null,
      ])
    ),
  ]);
}

function findOpenRange(periods) {
  const ranges = periods
    .map((period) => [parseScheduleTime(period.from), parseScheduleTime(period.to)])
    .sort((a, b) => a[0] - b[0]);
  const gaps = [];
  let cursor = 0;
  for (const [from, to] of ranges) {
    if (from > cursor) gaps.push([cursor, from]);
    cursor = Math.max(cursor, to);
  }
  if (cursor < 1440) gaps.push([cursor, 1440]);
  const preferred = gaps.find(([from, to]) => Math.max(from, 8 * 60) + 60 <= to);
  if (preferred) {
    const from = Math.max(preferred[0], 8 * 60);
    return [from, from + 60];
  }
  const hour = gaps.find(([from, to]) => to - from >= 60);
  if (hour) return [hour[0], hour[0] + 60];
  const smallest = gaps.find(([from, to]) => to - from >= STEP_MINUTES);
  return smallest ? [smallest[0], smallest[0] + STEP_MINUTES] : null;
}

function addSchedulePeriod(schedule, day) {
  if (!DAY_KEYS.includes(day)) throw new Error("Invalid day");
  const next = editableSchedule(schedule);
  const range = findOpenRange(next[day]);
  if (!range) return null;
  next[day].push({ from: scheduleTime(range[0]), to: scheduleTime(range[1]) });
  next[day].sort((a, b) => parseScheduleTime(a.from) - parseScheduleTime(b.from));
  validateSchedule(next);
  return next;
}

function updateSchedulePeriod(schedule, day, index, from, to) {
  const next = editableSchedule(schedule);
  if (!DAY_KEYS.includes(day) || !next[day][index]) throw new Error("Invalid period");
  next[day][index] = {
    ...next[day][index],
    from: scheduleTime(from),
    to: scheduleTime(to),
  };
  next[day].sort((a, b) => parseScheduleTime(a.from) - parseScheduleTime(b.from));
  validateSchedule(next);
  return next;
}

function deleteSchedulePeriod(schedule, day, index) {
  const next = editableSchedule(schedule);
  if (!DAY_KEYS.includes(day) || !next[day][index]) throw new Error("Invalid period");
  next[day].splice(index, 1);
  validateSchedule(next);
  return next;
}

function copyScheduleDay(schedule, sourceDay, targetDays) {
  const next = editableSchedule(schedule);
  if (!DAY_KEYS.includes(sourceDay)) throw new Error("Invalid day");
  for (const day of targetDays) {
    if (!DAY_KEYS.includes(day) || day === sourceDay) continue;
    next[day] = deepClone(next[sourceDay]);
  }
  validateSchedule(next);
  return next;
}

function normalizeTarget(target) {
  if (target === undefined || target === null) return {};
  if (typeof target !== "object" || Array.isArray(target)) throw new Error("Invalid target");
  const out = {};
  const validators = {
    entity_id: /^[a-z0-9_]+\.[a-z0-9_]+$/i,
    device_id: /^[a-z0-9_-]+$/i,
    area_id: /^[a-z0-9_-]+$/i,
  };
  for (const key of Object.keys(target)) {
    if (!validators[key] && target[key] !== undefined && target[key] !== null && target[key] !== "") {
      throw new Error("Invalid target");
    }
  }
  for (const [key, pattern] of Object.entries(validators)) {
    const raw = target[key];
    if (raw === undefined || raw === null || raw === "") continue;
    const values = (Array.isArray(raw) ? raw : [raw]).map(String);
    if (!values.length || values.some((value) => !pattern.test(value))) throw new Error("Invalid target");
    out[key] = [...new Set(values)];
  }
  return out;
}

function hasTarget(target) {
  try {
    return Object.values(normalizeTarget(target)).some((values) => values.length);
  } catch (_err) {
    return false;
  }
}

function targetKey(target) {
  const normalized = normalizeTarget(target);
  return JSON.stringify(Object.fromEntries(
    Object.entries(normalized).map(([key, values]) => [key, [...values].sort()])
  ));
}

function automationIdFor(config) {
  const fallback = "schedule_timeline_" + String(config?.entity || "schedule").replace(/^[^.]+\./, "");
  const id = String(config?.automation_id || fallback).toLowerCase().replace(/[^a-z0-9_-]+/g, "_").replace(/^_+|_+$/g, "");
  if (!id) throw new Error("Invalid automation ID");
  return id.slice(0, 120);
}

function generateAutomationId(entityId) {
  const random = globalThis.crypto?.randomUUID
    ? globalThis.crypto.randomUUID().replace(/-/g, "").slice(0, 10)
    : Math.random().toString(36).slice(2, 12);
  const schedule = String(entityId || "schedule").replace(/^[^.]+\./, "").replace(/[^a-z0-9_]+/gi, "_").toLowerCase();
  return ("schedule_timeline_" + schedule + "_" + random).slice(0, 120);
}

function buildManagedAutomation(entityId, target, automationId, displayName) {
  if (!/^(?:schedule|schedule_timeline_access)\.[a-z0-9_]+$/i.test(String(entityId || ""))) {
    throw new Error("Invalid schedule entity");
  }
  const safeTarget = normalizeTarget(target);
  if (!hasTarget(safeTarget)) throw new Error("Invalid target");
  const marker = MANAGED_AUTOMATION_MARKER + ":" + entityId;
  return {
    id: automationId,
    alias: "Schedule Timeline: " + String(displayName || entityId).slice(0, 80),
    description: marker + "\nAutomatically generated. Change it through the Schedule Timeline Card.",
    initial_state: true,
    triggers: [
      { trigger: "state", entity_id: entityId, to: "on", id: "schedule_on" },
      { trigger: "state", entity_id: entityId, to: "off", id: "schedule_off" },
      { trigger: "homeassistant", event: "start", id: "home_assistant_start" },
    ],
    conditions: [],
    actions: [
      {
        wait_template: "{{ states('" + entityId + "') in ['on', 'off'] }}",
        timeout: "00:01:00",
        continue_on_timeout: false,
      },
      {
        choose: [
          {
            conditions: [{ condition: "state", entity_id: entityId, state: "on" }],
            sequence: [{ action: "homeassistant.turn_on", target: safeTarget }],
          },
        ],
        default: [{ action: "homeassistant.turn_off", target: safeTarget }],
      },
    ],
    mode: "restart",
  };
}

function isManagedAutomation(automation, entityId) {
  return typeof automation?.description === "string" &&
    automation.description.split("\n").includes(MANAGED_AUTOMATION_MARKER + ":" + entityId);
}

function managedTargetFromAutomation(automation) {
  try {
    const choose = (automation?.actions || automation?.action || []).find((item) => Array.isArray(item?.choose));
    const target = choose?.choose?.[0]?.sequence?.find((item) => item?.target)?.target;
    return normalizeTarget(target);
  } catch (_err) {
    return {};
  }
}

function requestErrorMessage(error) {
  for (const message of [error?.body?.message, error?.message, error?.error, error?.body, error]) {
    if (typeof message === "string" && message.trim()) return message;
  }
  const status = error?.status_code ?? error?.status;
  return status ? "HTTP " + status : "Unknown error";
}

function isSharedSchedule(entity) {
  return entity?.startsWith(ACCESS_DOMAIN + ".") === true;
}

function isNotFoundError(error) {
  const status = error?.status_code ?? error?.status;
  if (status != null) return status === 404;
  return error?.code === 404 || error?.code === "not_found" ||
    /\b404\b|not found/i.test(requestErrorMessage(error));
}

async function fetchAutomationConfig(hass, automationId) {
  try {
    return await hass.callApi("GET", "config/automation/config/" + encodeURIComponent(automationId));
  } catch (error) {
    if (isNotFoundError(error)) return null;
    throw error;
  }
}

async function callTargetService(hass, service, target) {
  const safeTarget = normalizeTarget(target);
  if (!hasTarget(safeTarget)) return;
  await hass.callService("homeassistant", service, {}, safeTarget);
}

async function deleteManagedAutomation(hass, entityId, automationId, ownershipError) {
  const existing = await fetchAutomationConfig(hass, automationId);
  if (!existing) return false;
  if (!isManagedAutomation(existing, entityId)) throw new Error(ownershipError);
  const oldTarget = managedTargetFromAutomation(existing);
  if (hasTarget(oldTarget)) await callTargetService(hass, "turn_off", oldTarget);
  await hass.callApi("DELETE", "config/automation/config/" + encodeURIComponent(automationId));
  return true;
}

function isScheduleActive(schedule, hass, now = new Date()) {
  const timezone = hass?.config?.time_zone;
  const parts = tzParts(now, timezone);
  const date = new Date(Date.UTC(parts.y, parts.m - 1, parts.d));
  const day = DAY_KEYS[date.getUTCDay()];
  const minute = parts.h * 60 + parts.min;
  return (schedule?.[day] || []).some((period) => {
    const from = parseScheduleTime(period.from);
    const to = parseScheduleTime(period.to);
    return minute >= from && minute < to;
  });
}

const dtfCache = {};
function tzParts(date, tz) {
  let key = tz || "local";
  let f = dtfCache[key];
  if (!f) {
    const opts = {
      hourCycle: "h23",
      year: "numeric",
      month: "numeric",
      day: "numeric",
      hour: "numeric",
      minute: "numeric",
    };
    try {
      f = new Intl.DateTimeFormat("en-US", tz ? { ...opts, timeZone: tz } : opts);
    } catch (e) {
      f = new Intl.DateTimeFormat("en-US", opts);
    }
    dtfCache[key] = f;
  }
  const o = {};
  for (const p of f.formatToParts(date)) o[p.type] = p.value;
  return { y: +o.year, m: +o.month, d: +o.day, h: +o.hour % 24, min: +o.minute };
}

class ScheduleTimelineCard extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._list = null;
    this._loading = false;
    this._lastFetch = 0;
    this._key = "";
    this._editingSchedule = false;
    this._scheduleDraft = null;
    this._scheduleSnapshot = "";
    this._scheduleRevision = null;
    this._scheduleConflict = false;
    this._selectedPeriod = null;
    this._managerMessage = "";
    this._managerError = false;
    this._savingSchedule = false;
  }

  static getConfigElement() {
    return document.createElement("schedule-timeline-card-editor");
  }

  static getStubConfig(hass) {
    const entity = Object.keys((hass && hass.states) || {}).find((id) => id.startsWith("schedule.") || isSharedSchedule(id));
    return { entity: entity || "schedule.exemplo", mode: "calendar", days: 5 };
  }

  setConfig(config) {
    if (!config || !config.entity) throw new Error(translationFor(config).configRequired);
    const entityChanged = this._config && this._config.entity !== config.entity;
    const days = Math.round(clamp(config.days ?? 5, 1, 7));
    let start = Math.round(clamp(config.start_hour ?? 0, 0, 23));
    let end = Math.round(clamp(config.end_hour ?? 24, 1, 24));
    if (end <= start) {
      start = 0;
      end = 24;
    }
    this._config = {
      mode: "simple",
      show_icon: true,
      show_next: true,
      show_now_marker: true,
      show_total: false,
      show_legend: true,
      tap_action: "more-info",
      ...config,
      days,
      start_hour: start,
      end_hour: end,
    };
    if (entityChanged) this._list = null;
    if (entityChanged || !this._config.manage_schedule) this._resetScheduleEditor();
    this._lastFetch = 0;
    this._render();
  }

  set hass(hass) {
    this._hass = hass;
    if (!this._config) return;
    const st = hass.states[this._config.entity];
    const a = (st && st.attributes) || {};
    const key = st
      ? `${st.state}|${st.last_updated}|${st.last_reported || ""}|${JSON.stringify(a)}`
      : "none";
    const changed = st !== this._stateObj;
    this._stateObj = st;
    if (key !== this._key) {
      this._key = key;
      this._lastFetch = 0;
    }
    this._maybeFetch();
    if ((changed || !this._shown) && !this._editingSchedule) {
      this._shown = true;
      this._render();
    }
  }

  connectedCallback() {
    this._onDialogClosed = () => {
      if (!this._config || Date.now() > (this._afterTapUntil || 0)) return;
      this._lastFetch = 0;
      setTimeout(() => this._maybeFetch(), 400);
    };
    document.addEventListener("dialog-closed", this._onDialogClosed);
    this._timer = setInterval(() => {
      this._maybeFetch();
      if (!this._editingSchedule) this._render();
    }, TICK_MS);
    this._render();
  }

  disconnectedCallback() {
    clearInterval(this._timer);
    document.removeEventListener("dialog-closed", this._onDialogClosed);
  }

  _maybeFetch() {
    if (!this._config || !this._hass || this._loading || !this._needsConfig()) return;
    const age = Date.now() - this._lastFetch;
    const afterTap = Date.now() < (this._afterTapUntil || 0);
    if (age > REFETCH_MS || (afterTap && age > AFTER_TAP_REFETCH_MS)) this._fetch();
  }

  getCardSize() {
    const c = this._config || {};
    if (this._editingSchedule) return 12;
    if (c.mode === "calendar") return 2 + (c.days || 5) * 0.6;
    return c.mode === "next" ? 2 : 1;
  }

  getGridOptions() {
    const c = this._config || {};
    return { columns: c.mode === "simple" ? 6 : 12, rows: "auto", min_columns: 3 };
  }

  _needsConfig() {
    const c = this._config;
    if (!c) return false;
    const a = (this._stateObj && this._stateObj.attributes) || {};
    return c.manage_schedule || c.mode === "calendar" || (c.mode === "next" && !a.next_event);
  }

  async _loadScheduleList(entity) {
    if (isSharedSchedule(entity)) {
      const plan = await this._hass.callWS({ type: ACCESS_DOMAIN + "/get", entity_id: entity });
      return plan ? [plan] : [];
    }
    const list = await this._hass.callWS({ type: "schedule/list" });
    return Array.isArray(list) ? list : [];
  }

  async _fetch() {
    if (this._loading || !this._hass || !this._hass.callWS) return;
    this._loading = true;
    const entity = this._config.entity;
    const previousConflict = this._scheduleConflict;
    const couldEdit = this._canEditSchedule();
    try {
      const list = await this._loadScheduleList(entity);
      if (entity !== this._config.entity) return;
      this._list = list;
      if (this._editingSchedule && this._scheduleSnapshot) {
        const current = this._findSchedule();
        this._scheduleConflict = !current || scheduleKey(current) !== this._scheduleSnapshot ||
          (isSharedSchedule(entity) && current.revision !== this._scheduleRevision);
      }
    } catch (e) {
      if (entity !== this._config.entity) return;
      this._list = [];
    } finally {
      this._loading = false;
    }
    this._lastFetch = Date.now();
    if (!this._editingSchedule || previousConflict !== this._scheduleConflict ||
        couldEdit !== this._canEditSchedule()) this._render();
  }

  _findSchedule() {
    if (!this._list) return null;
    if (isSharedSchedule(this._config.entity)) return this._list[0] || null;
    const id = this._config.entity.split(".")[1];
    const fn = this._stateObj && this._stateObj.attributes.friendly_name;
    return this._list.find((i) => i.id === id) || this._list.find((i) => i.name === fn) || null;
  }

  _isAdmin() {
    return this._hass?.user?.is_admin === true;
  }

  _canEditSchedule() {
    return !!this._config?.manage_schedule && (isSharedSchedule(this._config.entity)
      ? this._findSchedule()?.can_edit === true
      : this._isAdmin());
  }

  _resetScheduleEditor() {
    this._editingSchedule = false;
    this._scheduleDraft = null;
    this._scheduleSnapshot = "";
    this._scheduleRevision = null;
    this._scheduleConflict = false;
    this._selectedPeriod = null;
    this._managerMessage = "";
    this._managerError = false;
    this._controlRetry = false;
  }

  _beginScheduleEdit() {
    const schedule = this._findSchedule();
    const t = this._t();
    if (!this._canEditSchedule()) {
      this._managerMessage = isSharedSchedule(this._config.entity) ? t.sharedNoAccess : t.managementAdminOnly;
      this._managerError = true;
      this._render();
      return;
    }
    if (!schedule) {
      this._managerMessage = this._list ? t.manageYamlUnsupported : t.manageNoSchedule;
      this._managerError = true;
      this._render();
      return;
    }
    this._scheduleDraft = editableSchedule(schedule);
    this._scheduleSnapshot = scheduleKey(schedule);
    this._scheduleRevision = schedule.revision ?? null;
    this._scheduleConflict = false;
    this._selectedPeriod = null;
    this._managerMessage = "";
    this._managerError = false;
    this._controlRetry = false;
    this._editingSchedule = true;
    this._render();
  }

  _reloadScheduleEdit() {
    const schedule = this._findSchedule();
    if (!schedule || !this._canEditSchedule()) return;
    this._scheduleDraft = editableSchedule(schedule);
    this._scheduleSnapshot = scheduleKey(schedule);
    this._scheduleRevision = schedule.revision ?? null;
    this._scheduleConflict = false;
    this._selectedPeriod = null;
    this._managerMessage = "";
    this._managerError = false;
    this._controlRetry = false;
    this._render();
  }

  _editorDayLabel(day) {
    const index = DAY_KEYS.indexOf(day);
    const date = new Date(Date.UTC(2024, 0, 7 + index));
    try {
      const value = new Intl.DateTimeFormat(this._lang(), { weekday: "short", timeZone: "UTC" }).format(date);
      return value.replace(/\.$/, "");
    } catch (_err) {
      return day.slice(0, 3);
    }
  }

  _scheduleManagerHtml(t) {
    if (!this._config.manage_schedule) return "";
    const shared = isSharedSchedule(this._config.entity);
    const canEdit = this._canEditSchedule();
    const schedule = this._findSchedule();
    const message = this._managerMessage
      ? `<div class="mgr-message${this._managerError ? " error" : ""}" role="status">${esc(this._managerMessage)}</div>`
      : "";
    if (!canEdit) {
      const hint = !shared ? t.managementAdminOnly : !this._list ? t.manageNoSchedule
        : !schedule ? t.sharedUnavailable : t.sharedNoAccess;
      return '<div class="manager"><div class="mgr-message">' + esc(hint) + '</div></div>';
    }
    if (!this._editingSchedule) {
      const disabled = !schedule;
      const hint = !schedule
        ? `<div class="mgr-message">${esc(this._list ? t.manageYamlUnsupported : t.manageNoSchedule)}</div>`
        : "";
      return `<div class="manager">${hint}${message}<button class="mgr-btn primary" data-mgr="edit" ${disabled ? "disabled" : ""}><ha-icon icon="mdi:pencil"></ha-icon>${esc(t.manageEdit)}</button></div>`;
    }
    if (!this._scheduleDraft) return `<div class="manager"><div class="mgr-message">${esc(t.manageNoSchedule)}</div></div>`;

    const dirty = scheduleKey(this._scheduleDraft) !== this._scheduleSnapshot;
    const selected = this._selectedPeriod;
    const axis = [0, 6, 12, 18, 24]
      .map((hour) => `<span style="left:${(hour / 24) * 100}%">${hour}:00</span>`)
      .join("");
    const rows = EDIT_DAY_KEYS.map((day) => {
      const periods = this._scheduleDraft[day];
      const blocks = periods.map((period, index) => {
        const from = parseScheduleTime(period.from);
        const to = parseScheduleTime(period.to);
        const isSelected = selected?.day === day && selected?.index === index;
        const dataHint = period.data ? "\n" + Object.entries(period.data).map(([key, value]) => key + ": " + value).join(", ") : "";
        const grips = isSelected
          ? `<span class="mgr-grip start" data-mgr-grip="start"></span><span class="mgr-grip end" data-mgr-grip="end"></span>`
          : "";
        return `<button class="mgr-block${isSelected ? " selected" : ""}" data-mgr="select" data-day="${day}" data-index="${index}" title="${esc(fmtHM(from) + " \u2192 " + fmtHM(to) + dataHint)}" style="left:${(from / 1440) * 100}%;width:${((to - from) / 1440) * 100}%">${grips}</button>`;
      }).join("");
      return `<div class="mgr-row"><div class="mgr-day">${esc(this._editorDayLabel(day))}</div><div class="mgr-track" data-day="${day}">${blocks}</div><button class="mgr-icon-btn" data-mgr="add" data-day="${day}" title="${esc(t.manageAdd)}" aria-label="${esc(t.manageAdd)}"><ha-icon icon="mdi:plus"></ha-icon></button></div>`;
    }).join("");

    let periodEditor = "";
    if (selected && this._scheduleDraft[selected.day]?.[selected.index]) {
      const period = this._scheduleDraft[selected.day][selected.index];
      periodEditor = `<div class="mgr-period">
        <div class="mgr-fields">
          <label>${esc(t.manageStart)}<input type="text" inputmode="numeric" pattern="(?:[01]\\d|2[0-3]):[0-5]\\d" data-mgr-time="from" value="${esc(fmtHM(parseScheduleTime(period.from)))}"></label>
          <label>${esc(t.manageEnd)}<input type="text" inputmode="numeric" pattern="(?:(?:[01]\\d|2[0-3]):[0-5]\\d|24:00)" data-mgr-time="to" value="${esc(fmtHM(parseScheduleTime(period.to)))}"></label>
          <button class="mgr-btn danger" data-mgr="delete"><ha-icon icon="mdi:delete-outline"></ha-icon>${esc(t.manageDelete)}</button>
        </div>
        <div class="mgr-copy">
          <button class="mgr-btn" data-mgr="copy-weekdays">${esc(t.manageCopyWeekdays)}</button>
          <button class="mgr-btn" data-mgr="copy-weekend">${esc(t.manageCopyWeekend)}</button>
          <button class="mgr-btn" data-mgr="copy-all">${esc(t.manageCopyAll)}</button>
        </div>
      </div>`;
    }

    const conflict = this._scheduleConflict
      ? `<div class="mgr-conflict"><span>${esc(t.manageConflict)}</span><button class="mgr-btn" data-mgr="reload">${esc(t.manageReload)}</button></div>`
      : "";
    const state = this._managerMessage || (dirty ? t.manageUnsaved : t.manageNoChanges);
    const saveDisabled = this._savingSchedule || this._scheduleConflict ||
      (!dirty && !this._controlRetry && !(this._isAdmin() && hasTarget(this._config.target)));
    return `<div class="manager editing">
      ${conflict}
      <div class="mgr-axis"><div></div><div>${axis}</div><div></div></div>
      <div class="mgr-grid">${rows}</div>
      ${periodEditor}
      <div class="mgr-savebar">
        <span class="mgr-message${this._managerError ? " error" : ""}" role="status">${esc(state)}</span>
        <span>
          <button class="mgr-btn" data-mgr="cancel">${esc(t.manageCancel)}</button>
          <button class="mgr-btn primary" data-mgr="save" ${saveDisabled ? "disabled" : ""}>${esc(t.manageSave)}</button>
        </span>
      </div>
    </div>`;
  }

  _setManagerError(message) {
    this._managerMessage = message;
    this._managerError = true;
    this._render();
  }

  _mutateDraft(next) {
    this._scheduleDraft = next;
    this._managerMessage = "";
    this._managerError = false;
    this._controlRetry = false;
    this._render();
  }

  _handleManagerClick(event) {
    const control = event.target.closest("[data-mgr]");
    if (!control) return false;
    event.preventDefault();
    event.stopPropagation();
    const action = control.dataset.mgr;
    const t = this._t();
    if (action === "edit") this._beginScheduleEdit();
    else if (action === "cancel") {
      this._resetScheduleEditor();
      this._render();
    } else if (action === "reload") this._reloadScheduleEdit();
    else if (action === "select") {
      this._selectedPeriod = { day: control.dataset.day, index: Number(control.dataset.index) };
      this._render();
    } else if (action === "add") {
      const day = control.dataset.day;
      const next = addSchedulePeriod(this._scheduleDraft, day);
      if (!next) this._setManagerError(t.manageAddUnavailable);
      else {
        const added = next[day].findIndex((period) =>
          !(this._scheduleDraft[day] || []).some((old) => old.from === period.from && old.to === period.to)
        );
        this._selectedPeriod = { day, index: Math.max(0, added) };
        this._mutateDraft(next);
      }
    } else if (action === "delete" && this._selectedPeriod) {
      const { day, index } = this._selectedPeriod;
      this._selectedPeriod = null;
      this._mutateDraft(deleteSchedulePeriod(this._scheduleDraft, day, index));
    } else if (action.startsWith("copy-") && this._selectedPeriod) {
      const source = this._selectedPeriod.day;
      const targets = action === "copy-weekdays"
        ? ["monday", "tuesday", "wednesday", "thursday", "friday"]
        : action === "copy-weekend"
          ? ["saturday", "sunday"]
          : EDIT_DAY_KEYS;
      this._mutateDraft(copyScheduleDay(this._scheduleDraft, source, targets));
    } else if (action === "save") {
      this._saveScheduleAndControl();
    }
    return true;
  }

  _handleManagerTime(event) {
    const input = event.target.closest("[data-mgr-time]");
    if (!input || !this._selectedPeriod) return false;
    event.stopPropagation();
    const { day, index } = this._selectedPeriod;
    const period = this._scheduleDraft[day][index];
    const from = input.dataset.mgrTime === "from" ? parseScheduleTime(input.value) : parseScheduleTime(period.from);
    const to = input.dataset.mgrTime === "to" ? parseScheduleTime(input.value) : parseScheduleTime(period.to);
    try {
      this._mutateDraft(updateSchedulePeriod(this._scheduleDraft, day, index, from, to));
    } catch (_err) {
      this._setManagerError(this._t().manageInvalid);
    }
    return true;
  }

  _handleGripDown(event) {
    const grip = event.target.closest("[data-mgr-grip]");
    if (!grip || !this._selectedPeriod || event.button > 0) return false;
    event.preventDefault();
    event.stopPropagation();
    const { day, index } = this._selectedPeriod;
    const periods = this._scheduleDraft[day];
    const period = periods[index];
    const edge = grip.dataset.mgrGrip;
    const track = grip.closest(".mgr-track");
    const block = grip.closest(".mgr-block");
    const rect = track.getBoundingClientRect();
    const originalFrom = parseScheduleTime(period.from);
    const originalTo = parseScheduleTime(period.to);
    const minimum = edge === "start"
      ? (index ? parseScheduleTime(periods[index - 1].to) : 0)
      : originalFrom + STEP_MINUTES;
    const maximum = edge === "start"
      ? originalTo - STEP_MINUTES
      : (index + 1 < periods.length ? parseScheduleTime(periods[index + 1].from) : 1440);
    let value = edge === "start" ? originalFrom : originalTo;
    const move = (moveEvent) => {
      const raw = ((moveEvent.clientX - rect.left) / rect.width) * 1440;
      value = Math.max(minimum, Math.min(maximum, Math.round(raw / STEP_MINUTES) * STEP_MINUTES));
      const from = edge === "start" ? value : originalFrom;
      const to = edge === "end" ? value : originalTo;
      block.style.left = (from / 1440) * 100 + "%";
      block.style.width = ((to - from) / 1440) * 100 + "%";
      const input = this.shadowRoot.querySelector('[data-mgr-time="' + edge.replace("start", "from").replace("end", "to") + '"]');
      if (input) input.value = fmtHM(value);
    };
    const end = () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", end);
      window.removeEventListener("pointercancel", end);
      const from = edge === "start" ? value : originalFrom;
      const to = edge === "end" ? value : originalTo;
      try {
        this._mutateDraft(updateSchedulePeriod(this._scheduleDraft, day, index, from, to));
      } catch (_err) {
        this._setManagerError(this._t().manageInvalid);
      }
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", end, { once: true });
    window.addEventListener("pointercancel", end, { once: true });
    return true;
  }

  async _syncManagedAutomation(schedule, t) {
    let target;
    try {
      target = normalizeTarget(this._config.target);
    } catch (_err) {
      throw new Error(t.manageTargetInvalid);
    }
    // A schedule can be used by an automation maintained outside this card.
    if (!hasTarget(target)) return false;
    const automationId = automationIdFor(this._config);
    const existing = await fetchAutomationConfig(this._hass, automationId);
    if (existing && !isManagedAutomation(existing, this._config.entity)) {
      throw new Error(t.manageOwnershipError);
    }
    const oldTarget = existing ? managedTargetFromAutomation(existing) : {};
    const automation = buildManagedAutomation(
      this._config.entity,
      target,
      automationId,
      schedule.name || this._stateObj?.attributes?.friendly_name
    );
    await this._hass.callApi(
      "POST",
      "config/automation/config/" + encodeURIComponent(automationId),
      automation
    );
    if (hasTarget(oldTarget) && targetKey(oldTarget) !== targetKey(target)) {
      await callTargetService(this._hass, "turn_off", oldTarget);
    }
    await callTargetService(this._hass, isScheduleActive(schedule, this._hass) ? "turn_on" : "turn_off", target);
    return true;
  }

  async _saveScheduleAndControl() {
    if (this._savingSchedule || !this._scheduleDraft || !this._canEditSchedule()) return;
    const t = this._t();
    const entity = this._config.entity;
    const shared = isSharedSchedule(entity);
    try {
      validateSchedule(this._scheduleDraft);
    } catch (_err) {
      this._setManagerError(t.manageInvalid);
      return;
    }
    this._savingSchedule = true;
    this._managerMessage = "";
    this._managerError = false;
    this._render();
    let current;
    try {
      const latest = await this._loadScheduleList(entity);
      if (entity !== this._config.entity || !this._scheduleDraft) {
        this._savingSchedule = false;
        return;
      }
      this._list = latest;
      current = this._list.find((item) => item.id === this._scheduleDraft.id);
    } catch (error) {
      this._savingSchedule = false;
      this._setManagerError(requestErrorMessage(error));
      return;
    }
    if (!current || scheduleKey(current) !== this._scheduleSnapshot ||
        (shared && current.revision !== this._scheduleRevision)) {
      this._savingSchedule = false;
      this._scheduleConflict = true;
      this._setManagerError(t.manageConflict);
      return;
    }
    if (shared && current.can_edit !== true) {
      this._savingSchedule = false;
      this._setManagerError(t.sharedNoAccess);
      return;
    }
    const periods = Object.fromEntries(DAY_KEYS.map((day) => [day, deepClone(this._scheduleDraft[day])]));
    const payload = shared ? {
      type: ACCESS_DOMAIN + "/update",
      entity_id: entity,
      revision: this._scheduleRevision,
      periods,
    } : {
      type: "schedule/update",
      schedule_id: this._scheduleDraft.id,
      name: this._scheduleDraft.name,
      ...(this._scheduleDraft.icon ? { icon: this._scheduleDraft.icon } : {}),
      ...periods,
    };
    let updated;
    try {
      updated = await this._hass.callWS(payload);
    } catch (error) {
      this._savingSchedule = false;
      if (shared && error?.code === "conflict") {
        this._scheduleConflict = true;
        this._setManagerError(t.manageConflict);
        this._fetch();
      } else {
        this._setManagerError(requestErrorMessage(error));
      }
      return;
    }
    if (entity !== this._config.entity || !this._scheduleDraft) {
      this._savingSchedule = false;
      return;
    }
    const saved = editableSchedule(updated || this._scheduleDraft);
    const itemIndex = this._list?.findIndex((item) => item.id === saved.id) ?? -1;
    if (itemIndex >= 0) this._list[itemIndex] = shared ? updated : saved;
    this._scheduleDraft = saved;
    this._scheduleSnapshot = scheduleKey(saved);
    this._scheduleRevision = updated?.revision ?? null;
    this._scheduleConflict = false;
    let controlSaved;
    try {
      controlSaved = this._isAdmin() && await this._syncManagedAutomation(saved, t);
    } catch (error) {
      this._savingSchedule = false;
      this._controlRetry = true;
      this._managerMessage = interpolate(t.manageScheduleSavedControlFailed, { error: requestErrorMessage(error) });
      this._managerError = true;
      this._render();
      return;
    }
    this._savingSchedule = false;
    this._lastFetch = 0;
    this._editingSchedule = false;
    this._scheduleDraft = null;
    this._selectedPeriod = null;
    this._managerMessage = controlSaved ? t.manageSaved : t.manageScheduleOnlySaved;
    this._managerError = false;
    this._controlRetry = false;
    this._fetch();
  }

  _t() {
    return translationFor(this._config, this._hass);
  }

  _lang() {
    if (this._config && this._config.language && this._config.language !== "auto") {
      return normalizeLanguage(this._config.language);
    }
    return (this._hass && this._hass.locale && this._hass.locale.language) || navigator.language || DEFAULT_LANGUAGE;
  }

  _wd(dt) {
    let s;
    try {
      s = new Intl.DateTimeFormat(this._lang(), { weekday: "short", timeZone: "UTC" }).format(dt);
    } catch (e) {
      s = DAY_KEYS[dt.getUTCDay()].slice(0, 3);
    }
    s = s.replace(/\.$/, "");
    return `${s.charAt(0).toUpperCase()}${s.slice(1)} ${pad(dt.getUTCDate())}`;
  }

  _icon(isOn) {
    const c = this._config;
    const entIcon = this._stateObj && this._stateObj.attributes.icon;
    const base = c.icon || entIcon || "mdi:calendar-clock";
    return isOn ? base : c.icon_off || base;
  }

  _next(np, nowMin, now, sch) {
    const st = this._stateObj;
    const tz = this._hass.config && this._hass.config.time_zone;
    const na = st.attributes.next_event;
    if (na) {
      const d = new Date(na);
      if (!Number.isNaN(d.getTime())) {
        const p = tzParts(d, tz);
        return {
          dayDiff: Math.round((Date.UTC(p.y, p.m - 1, p.d) - Date.UTC(np.y, np.m - 1, np.d)) / 864e5),
          min: p.h * 60 + p.min,
          until: (d.getTime() - now.getTime()) / 60000,
        };
      }
    }
    if (!sch) return null;
    const ivs = [];
    for (let off = 0; off <= 7; off++) {
      const key = DAY_KEYS[new Date(Date.UTC(np.y, np.m - 1, np.d + off)).getUTCDay()];
      for (const it of sch[key] || []) {
        ivs.push([off * 1440 + parseTime(it.from), off * 1440 + parseTime(it.to)]);
      }
    }
    ivs.sort((a, b) => a[0] - b[0]);
    const merged = [];
    for (const iv of ivs) {
      const last = merged[merged.length - 1];
      if (last && iv[0] <= last[1]) last[1] = Math.max(last[1], iv[1]);
      else merged.push([...iv]);
    }
    let target = null;
    for (const iv of merged) {
      if (nowMin >= iv[0] && nowMin < iv[1]) {
        target = iv[1];
        break;
      }
      if (iv[0] > nowMin) {
        target = iv[0];
        break;
      }
    }
    if (target === null) return null;
    return { dayDiff: Math.floor(target / 1440), min: target % 1440, until: target - nowMin };
  }

  _nextLabel(n, isOn, np, t) {
    if (!n) return t.noNext;
    const time = fmtHM(n.min);
    const state = isOn ? "Off" : "On";
    if (n.dayDiff <= 0) return interpolate(t[`next${state}Today`], { time });
    if (n.dayDiff === 1) return interpolate(t[`next${state}Tomorrow`], { time });
    const dt = new Date(Date.UTC(np.y, np.m - 1, np.d + n.dayDiff));
    return interpolate(t[`next${state}Date`], { date: this._wd(dt), time });
  }

  _calendar(np, nowMin, t, sch) {
    const c = this._config;
    if (!this._list) return `<div class="msg">${t.loading}</div>`;
    if (!sch) return `<div class="msg">${t.noConfig}</div>`;

    const S = c.start_hour * 60;
    const E = c.end_hour * 60;
    const span = E - S;
    const pct = (m) => ((m - S) / span) * 100;
    const nowPct = pct(nowMin);
    const showNow = c.show_now_marker && nowMin >= S && nowMin <= E;

    const spanH = span / 60;
    const step = spanH > 12 ? 6 : spanH > 6 ? 2 : 1;
    let ticksHtml = "";
    for (let h = Math.ceil(S / 60 / step) * step; h * 60 <= E; h += step) {
      const p = pct(h * 60);
      const tf = p <= 0 ? "none" : p >= 100 ? "translateX(-100%)" : "translateX(-50%)";
      ticksHtml += `<span class="tick" style="left:${p.toFixed(2)}%;transform:${tf}">${h}h</span>`;
    }
    const totSpacer = c.show_total ? `<div class="tot"></div>` : "";
    let html = `<div class="grid"><div class="day axis"><div class="lbl"></div><div class="ticks">${ticksHtml}</div>${totSpacer}</div>`;

    for (let i = 0; i < c.days; i++) {
      const dt = new Date(Date.UTC(np.y, np.m - 1, np.d + i));
      const items = sch[DAY_KEYS[dt.getUTCDay()]] || [];
      let blocks = "";
      let total = 0;
      for (const it of items) {
        const from = parseTime(it.from);
        const to = parseTime(it.to);
        total += Math.max(0, to - from);
        const a = Math.max(from, S);
        const b = Math.min(to, E);
        if (b <= a) continue;
        let tip = `${fmtHM(from)} \u2192 ${fmtHM(to)} (${fmtDuration(to - from, t)})`;
        if (it.data && typeof it.data === "object") {
          const extra = Object.entries(it.data).map(([k, v]) => `${k}: ${v}`).join(", ");
          if (extra) tip += `\n${extra}`;
        }
        blocks += `<div class="blk" title="${esc(tip)}" style="left:${pct(a).toFixed(2)}%;width:${(((b - a) / span) * 100).toFixed(2)}%"></div>`;
      }
      const today = i === 0;
      const marker = today && showNow ? `<div class="now" style="left:${nowPct.toFixed(2)}%"></div>` : "";
      const tot = c.show_total ? `<div class="tot">${total ? fmtDuration(total, t) : "\u2013"}</div>` : "";
      html += `<div class="day${today ? " today" : ""}"><div class="lbl">${esc(this._wd(dt))}</div><div class="track">${blocks}${marker}</div>${tot}</div>`;
    }
    html += `</div>`;

    if (c.show_legend) {
      html += `<div class="legend"><span><i class="dot"></i>${t.on}</span>`;
      if (showNow) html += `<span><i class="bar"></i>${t.now} (${fmtHM(nowMin)})</span>`;
      html += `</div>`;
    }
    return html;
  }

  _render() {
    if (!this._config || !this._hass) return;
    const c = this._config;
    const st = this._stateObj;
    const t = this._t();
    const root = this.shadowRoot;

    if (!st) {
      root.innerHTML = `<style>${STYLE}</style><ha-card><div class="msg">${t.missing} ${esc(c.entity)}</div></ha-card>`;
      return;
    }

    const now = new Date();
    const tz = this._hass.config && this._hass.config.time_zone;
    const np = tzParts(now, tz);
    const nowMin = np.h * 60 + np.min;
    const isOn = st.state === "on";
    const unavailable = st.state === "unavailable" || st.state === "unknown";
    const name = c.name || st.attributes.friendly_name || c.entity;
    const sch = this._findSchedule();

    const stateText = unavailable ? t.unavailable : isOn ? t.on : t.off;
    const needNext = c.mode === "next" || (c.mode === "calendar" && c.show_next);
    const n = needNext && !unavailable ? this._next(np, nowMin, now, sch) : null;
    const nextLabel = needNext ? (unavailable ? t.unavailable : this._nextLabel(n, isOn, np, t)) : "";
    const countdown = n ? interpolate(t.countdown, { duration: fmtUntil(n.until, t) }) : "";

    let info;
    let chip = `<span class="chip${isOn ? " on" : ""}">${stateText}</span>`;
    if (c.mode === "simple") {
      info = `<div class="name">${esc(name)}</div><div class="sub${isOn ? " on" : ""}">${stateText}</div>`;
      chip = "";
    } else if (c.mode === "next") {
      info = `<div class="name">${esc(name)}</div><div class="sub nextline"><span class="strong">${esc(nextLabel)}</span>${countdown ? ` \u00b7 ${esc(countdown)}` : ""}</div>`;
    } else {
      const line = [nextLabel, countdown].filter(Boolean).join(" \u00b7 ");
      info = `<div class="name">${esc(name)}</div>${c.show_next ? `<div class="sub">${esc(line)}</div>` : ""}`;
    }

    const icon = c.show_icon
      ? `<div class="ico${isOn ? " on" : ""}"><ha-icon icon="${esc(this._icon(isOn))}"></ha-icon></div>`
      : "";
    const onColor = safeCssColor(c.on_color, "var(--success-color, #43a047)");
    const nowColor = safeCssColor(c.now_color, "var(--error-color, #db4437)");
    const tap = typeof c.tap_action === "object" ? c.tap_action.action : c.tap_action;
    const clickable = tap !== "none";
    const body = c.mode === "calendar" ? this._calendar(np, nowMin, t, sch) : "";
    const manager = this._scheduleManagerHtml(t);

    root.innerHTML = `<style>${STYLE}</style><ha-card class="${clickable ? "click" : ""}${c.mode !== "calendar" && !this._editingSchedule ? " compact" : ""}" style="--on:${esc(onColor)};--nowc:${esc(nowColor)}"><div class="head">${icon}<div class="info">${info}</div>${chip}</div>${body}${manager}</ha-card>`;

    const card = root.querySelector("ha-card");
    if (card) {
      card.addEventListener("click", (event) => {
        if (this._handleManagerClick(event)) return;
        if (event.target.closest(".manager")) return;
        if (clickable) {
          this._afterTapUntil = Date.now() + AFTER_TAP_WINDOW_MS;
          this.dispatchEvent(
            new CustomEvent("hass-more-info", { detail: { entityId: c.entity }, bubbles: true, composed: true })
          );
        }
      });
      card.addEventListener("change", (event) => this._handleManagerTime(event));
      card.addEventListener("pointerdown", (event) => this._handleGripDown(event));
    }
  }
}

const STYLE = `
:host{display:block;container-type:inline-size}
ha-card{padding:12px 16px;overflow:hidden}
ha-card.click{cursor:pointer}
ha-card.compact{padding:8px 12px}
.sub.nextline{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.strong{color:var(--primary-text-color);font-weight:500}
@container (max-width:300px){.chip{display:none}}
.head{display:flex;align-items:center;gap:12px}
.ico{flex:none;width:40px;height:40px;border-radius:50%;display:flex;align-items:center;justify-content:center;background:color-mix(in srgb,var(--secondary-text-color) 15%,transparent);color:var(--secondary-text-color)}
.ico.on{background:color-mix(in srgb,var(--on) 18%,transparent);color:var(--on)}
.info{flex:1;min-width:0}
.name{font-size:14px;font-weight:500;color:var(--primary-text-color);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.main{font-size:16px;font-weight:500;color:var(--primary-text-color);line-height:1.35}
.sub{font-size:12px;color:var(--secondary-text-color);line-height:1.4}
.sub.on{color:var(--on)}
.chip{flex:none;font-size:12px;padding:2px 10px;border-radius:12px;background:color-mix(in srgb,var(--secondary-text-color) 15%,transparent);color:var(--secondary-text-color)}
.chip.on{background:color-mix(in srgb,var(--on) 18%,transparent);color:var(--on)}
.grid{margin-top:12px}
.day{display:flex;align-items:center;gap:8px;padding:4px 6px;margin:0 -6px;border-radius:8px}
.day.today{background:color-mix(in srgb,var(--primary-color) 12%,transparent)}
.day.axis{padding-top:0;padding-bottom:2px}
.lbl{flex:none;width:50px;font-size:12px;color:var(--secondary-text-color)}
.today .lbl{color:var(--primary-color);font-weight:500}
.track{flex:1;position:relative;height:20px;border-radius:4px;background:color-mix(in srgb,var(--secondary-text-color) 15%,transparent)}
.blk{position:absolute;top:0;bottom:0;border-radius:3px;background:var(--on);opacity:.85}
.today .blk{opacity:1}
.now{position:absolute;top:-3px;bottom:-3px;width:2px;margin-left:-1px;border-radius:1px;background:var(--nowc)}
.ticks{flex:1;position:relative;height:14px;font-size:11px;color:var(--secondary-text-color)}
.tick{position:absolute;top:0;white-space:nowrap}
.tot{flex:none;width:48px;text-align:right;font-size:11px;color:var(--secondary-text-color)}
.legend{display:flex;gap:14px;margin-top:10px;font-size:11px;color:var(--secondary-text-color)}
.legend span{display:inline-flex;align-items:center;gap:5px}
.dot{width:10px;height:10px;border-radius:2px;background:var(--on);display:inline-block}
.bar{width:2px;height:10px;background:var(--nowc);display:inline-block}
.msg{padding:8px 0;font-size:13px;color:var(--secondary-text-color)}
.manager{margin-top:12px;padding-top:12px;border-top:1px solid var(--divider-color)}
.manager.editing{cursor:default}
.mgr-btn,.mgr-icon-btn{box-sizing:border-box;border:1px solid var(--divider-color);border-radius:8px;background:var(--card-background-color);color:var(--primary-text-color);font:inherit;min-height:34px;padding:6px 10px;display:inline-flex;align-items:center;justify-content:center;gap:6px;cursor:pointer}
.mgr-btn:hover,.mgr-icon-btn:hover{background:color-mix(in srgb,var(--primary-color) 9%,var(--card-background-color))}
.mgr-btn:disabled,.mgr-icon-btn:disabled{opacity:.45;cursor:default}
.mgr-btn.primary{background:var(--primary-color);border-color:var(--primary-color);color:var(--text-primary-color,#fff)}
.mgr-btn.danger{color:var(--error-color,#db4437)}
.mgr-btn ha-icon,.mgr-icon-btn ha-icon{--mdc-icon-size:18px}
.mgr-icon-btn{width:34px;padding:4px}
.mgr-axis,.mgr-row{display:grid;grid-template-columns:58px minmax(0,1fr) 34px;gap:8px;align-items:center}
.mgr-axis{font-size:10px;color:var(--secondary-text-color);margin-bottom:3px}
.mgr-axis>div:nth-child(2){position:relative;height:14px}
.mgr-axis span{position:absolute;transform:translateX(-50%);white-space:nowrap}
.mgr-axis span:first-child{transform:none}
.mgr-axis span:last-child{transform:translateX(-100%)}
.mgr-grid{display:flex;flex-direction:column;gap:6px}
.mgr-day{font-size:12px;color:var(--secondary-text-color);overflow:hidden;text-overflow:ellipsis}
.mgr-track{position:relative;height:30px;border-radius:6px;background:color-mix(in srgb,var(--secondary-text-color) 14%,transparent);overflow:visible}
.mgr-track::before,.mgr-track::after{content:"";position:absolute;top:0;bottom:0;width:1px;background:color-mix(in srgb,var(--secondary-text-color) 16%,transparent)}
.mgr-track::before{left:25%}
.mgr-track::after{left:50%;box-shadow:calc((100% - 1px) / 2) 0 0 color-mix(in srgb,var(--secondary-text-color) 16%,transparent)}
.mgr-block{position:absolute;top:3px;height:24px;min-width:2px;border:0;border-radius:4px;background:var(--on);opacity:.85;cursor:pointer;padding:0}
.mgr-block.selected{opacity:1;outline:2px solid var(--primary-text-color);outline-offset:1px;z-index:2}
.mgr-grip{position:absolute;top:-3px;bottom:-3px;width:12px;background:var(--primary-text-color);border:2px solid var(--card-background-color);border-radius:6px;cursor:ew-resize}
.mgr-grip.start{left:-6px}
.mgr-grip.end{right:-6px}
.mgr-period{margin-top:12px;padding:10px;border-radius:8px;background:color-mix(in srgb,var(--secondary-text-color) 9%,transparent)}
.mgr-fields,.mgr-copy,.mgr-savebar{display:flex;align-items:flex-end;gap:8px;flex-wrap:wrap}
.mgr-fields label{font-size:12px;color:var(--secondary-text-color);display:flex;flex-direction:column;gap:3px}
.mgr-fields input{box-sizing:border-box;min-height:34px;border:1px solid var(--divider-color);border-radius:8px;padding:5px 8px;background:var(--card-background-color);color:var(--primary-text-color);font:inherit;color-scheme:light dark}
.mgr-copy{margin-top:8px}
.mgr-savebar{justify-content:space-between;margin-top:12px;min-height:36px}
.mgr-savebar>span:last-child{display:flex;gap:8px}
.mgr-message{font-size:12px;color:var(--secondary-text-color);line-height:1.4}
.mgr-message.error{color:var(--error-color,#db4437)}
.mgr-conflict{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:10px;padding:8px;border-radius:8px;background:color-mix(in srgb,var(--warning-color,#ff9800) 16%,transparent);font-size:12px}
@container (max-width:430px){.mgr-axis,.mgr-row{grid-template-columns:42px minmax(0,1fr) 32px}.mgr-btn{font-size:12px;padding:5px 8px}.mgr-day{font-size:11px}}
`;

const EDITOR_DEFAULTS = {
  language: "auto",
  mode: "simple",
  manage_schedule: false,
  days: 5,
  start_hour: 0,
  end_hour: 24,
  show_icon: true,
  show_next: true,
  show_now_marker: true,
  show_total: false,
  show_legend: true,
};

const EDITOR_LABEL_KEYS = {
  language: "editorLanguage",
  entity: "editorEntity",
  manage_schedule: "editorManageSchedule",
  target: "editorTarget",
  name: "editorName",
  icon: "editorIcon",
  icon_off: "editorIconOff",
  mode: "editorMode",
  days: "editorDays",
  start_hour: "editorStartHour",
  end_hour: "editorEndHour",
  show_icon: "editorShowIcon",
  show_next: "editorShowNext",
  show_now_marker: "editorShowNowMarker",
  show_total: "editorShowTotal",
  show_legend: "editorShowLegend",
  on_color: "editorOnColor",
  now_color: "editorNowColor",
};

function createEditorSchema(t, isAdmin = false) {
  return [
    { name: "entity", required: true, selector: { entity: { domain: ["schedule", ACCESS_DOMAIN] } } },
    ...(isAdmin ? [
      { name: "manage_schedule", selector: { boolean: {} } },
      {
        name: "target",
        selector: {
          target: {
            entity: {},
            device: {},
          },
        },
      },
    ] : []),
    { name: "name", selector: { text: {} } },
    {
      name: "language",
      selector: {
        select: {
          mode: "dropdown",
          options: [
            { value: "auto", label: t.editorLanguageAuto },
            ...Object.entries(LANGUAGE_NAMES).map(([value, label]) => ({ value, label })),
          ],
        },
      },
    },
    {
      type: "grid",
      name: "",
      schema: [
        { name: "icon", selector: { icon: {} } },
        { name: "icon_off", selector: { icon: {} } },
      ],
    },
    {
      name: "mode",
      selector: {
        select: {
          mode: "dropdown",
          options: [
            { value: "simple", label: t.editorModeSimple },
            { value: "next", label: t.editorModeNext },
            { value: "calendar", label: t.editorModeCalendar },
          ],
        },
      },
    },
    {
      type: "grid",
      name: "",
      schema: [
        { name: "days", selector: { number: { min: 1, max: 7, mode: "box" } } },
        { name: "start_hour", selector: { number: { min: 0, max: 23, mode: "box" } } },
        { name: "end_hour", selector: { number: { min: 1, max: 24, mode: "box" } } },
      ],
    },
    {
      type: "grid",
      name: "",
      schema: [
        { name: "show_icon", selector: { boolean: {} } },
        { name: "show_next", selector: { boolean: {} } },
        { name: "show_now_marker", selector: { boolean: {} } },
        { name: "show_total", selector: { boolean: {} } },
        { name: "show_legend", selector: { boolean: {} } },
      ],
    },
    {
      type: "grid",
      name: "",
      schema: [
        { name: "on_color", selector: { text: {} } },
        { name: "now_color", selector: { text: {} } },
      ],
    },
  ];
}

class ScheduleTimelineCardEditor extends HTMLElement {
  constructor() {
    super();
    this._status = "";
    this._statusError = false;
    this._automationStatusKey = "";
  }

  setConfig(config) {
    this._config = { ...config };
    this._render();
  }

  set hass(hass) {
    this._hass = hass;
    if (this._form) {
      const language = resolveLanguage(this._config, hass);
      const admin = hass?.user?.is_admin === true;
      if (language !== this._renderedLanguage || admin !== this._renderedAdmin) this._render();
      else {
        this._form.hass = hass;
        this._refreshAutomationStatus();
      }
    }
  }

  _dispatchConfig(config) {
    if (this._config?.entity !== config.entity) this._sharing = null;
    this._config = config;
    this._automationStatusKey = "";
    this.dispatchEvent(
      new CustomEvent("config-changed", { detail: { config }, bubbles: true, composed: true })
    );
  }

  async _handleFormChange(event) {
    event.stopPropagation();
    const t = translationFor(this._config, this._hass);
    const previous = this._config || {};
    const next = { ...event.detail.value };
    if (this._hass?.user?.is_admin !== true) {
      if (previous.manage_schedule && previous.entity) next.entity = previous.entity;
      if (previous.manage_schedule !== undefined) next.manage_schedule = previous.manage_schedule;
      if (previous.target !== undefined) next.target = previous.target;
      if (previous.automation_id) next.automation_id = previous.automation_id;
    }
    const entityChanged = !!previous.entity && previous.entity !== next.entity;
    if (entityChanged) delete next.automation_id;
    else if (previous.automation_id && !next.automation_id) next.automation_id = previous.automation_id;
    try {
      if (next.target !== undefined) normalizeTarget(next.target);
    } catch (_err) {
      this._status = t.manageTargetInvalid;
      this._statusError = true;
      this._form.data = { ...EDITOR_DEFAULTS, ...previous };
      this._renderExtras();
      return;
    }
    if (next.manage_schedule && hasTarget(next.target)) {
      if (!next.automation_id) next.automation_id = generateAutomationId(next.entity);
    }
    const removesControl = previous.manage_schedule && (
      next.manage_schedule === false ||
      (hasTarget(previous.target) && (!hasTarget(next.target) || entityChanged))
    );
    if (removesControl) {
      if (!window.confirm(t.automationRemoveConfirm)) {
        this._form.data = { ...EDITOR_DEFAULTS, ...previous };
        return;
      }
      try {
        await deleteManagedAutomation(
          this._hass,
          previous.entity,
          automationIdFor(previous),
          t.manageOwnershipError
        );
        this._status = t.automationRemoved;
        this._statusError = false;
      } catch (error) {
        this._status = error?.message || String(error);
        this._statusError = true;
        this._form.data = { ...EDITOR_DEFAULTS, ...previous };
        this._renderExtras();
        return;
      }
    }
    if (next.manage_schedule && !next.automation_id) {
      next.automation_id = generateAutomationId(next.entity);
    }
    const previousLanguage = resolveLanguage(previous, this._hass);
    this._dispatchConfig(next);
    if (resolveLanguage(next, this._hass) !== previousLanguage) this._render();
    else {
      this._form.data = { ...EDITOR_DEFAULTS, ...next };
      this._renderExtras();
    }
  }

  async _createSchedule() {
    const t = translationFor(this._config, this._hass);
    const nameInput = this._extras?.querySelector("[data-create-name]");
    const iconInput = this._extras?.querySelector("[data-create-icon]");
    const name = String(nameInput?.value || "").trim();
    const icon = String(iconInput?.value || "").trim();
    if (!name) {
      this._status = t.createScheduleNameRequired;
      this._statusError = true;
      this._renderExtras();
      return;
    }
    const replaceManagedControl = this._config?.manage_schedule && hasTarget(this._config.target);
    if (replaceManagedControl && !window.confirm(t.automationRemoveConfirm)) return;
    try {
      const created = await this._hass.callWS({
        type: "schedule/create",
        name,
        ...(icon ? { icon } : {}),
      });
      if (!created?.id || !/^[a-z0-9_]+$/i.test(created.id)) throw new Error("Invalid schedule response");
      if (replaceManagedControl) {
        await deleteManagedAutomation(
          this._hass,
          this._config.entity,
          automationIdFor(this._config),
          t.manageOwnershipError
        );
      }
      const next = {
        ...this._config,
        entity: "schedule." + created.id,
        manage_schedule: true,
        automation_id: generateAutomationId("schedule." + created.id),
      };
      this._status = t.createScheduleCreated;
      this._statusError = false;
      this._dispatchConfig(next);
      this._form.data = { ...EDITOR_DEFAULTS, ...next };
      this._renderExtras();
    } catch (error) {
      this._status = error?.message || String(error);
      this._statusError = true;
      this._renderExtras();
    }
  }

  async _removeControl() {
    const t = translationFor(this._config, this._hass);
    if (!window.confirm(t.automationRemoveConfirm)) return;
    try {
      await deleteManagedAutomation(
        this._hass,
        this._config.entity,
        automationIdFor(this._config),
        t.manageOwnershipError
      );
      const next = { ...this._config };
      delete next.target;
      this._status = t.automationRemoved;
      this._statusError = false;
      this._dispatchConfig(next);
      this._form.data = { ...EDITOR_DEFAULTS, ...next };
      this._renderExtras();
    } catch (error) {
      this._status = error?.message || String(error);
      this._statusError = true;
      this._renderExtras();
    }
  }

  async _refreshAutomationStatus() {
    if (this._hass?.user?.is_admin !== true || !this._config?.manage_schedule ||
        !this._config.entity || !hasTarget(this._config.target)) {
      return;
    }
    const t = translationFor(this._config, this._hass);
    const automationId = automationIdFor(this._config);
    const key = [this._config.entity, automationId, JSON.stringify(normalizeTarget(this._config.target))].join("|");
    if (key === this._automationStatusKey) return;
    this._automationStatusKey = key;
    try {
      const automation = await fetchAutomationConfig(this._hass, automationId);
      if (key !== this._automationStatusKey) return;
      const owned = !!automation && isManagedAutomation(automation, this._config.entity);
      const targetMatches = owned &&
        targetKey(managedTargetFromAutomation(automation)) === targetKey(this._config.target);
      this._status = !automation || (owned && !targetMatches)
        ? t.automationMissing
        : owned
          ? t.automationActive
          : t.automationConflict;
      this._statusError = !!automation && !owned;
    } catch (error) {
      if (key !== this._automationStatusKey) return;
      this._status = error?.message || String(error);
      this._statusError = true;
    }
    const status = this._extras?.querySelector("[data-automation-status]");
    if (status) {
      status.textContent = this._status;
      status.classList.toggle("error", this._statusError);
    }
  }

  async _loadSharing() {
    const entity = this._config?.entity;
    if (!entity || this._hass?.user?.is_admin !== true) return;
    const enabled = this._hass.config?.components?.includes(ACCESS_DOMAIN);
    if (!enabled && !isSharedSchedule(entity)) return;
    if (this._sharing?.entity === entity) return;
    const sharing = this._sharing = { entity, message: "", error: false, busy: false };
    if (!isSharedSchedule(entity)) return;
    sharing.busy = true;
    this._renderSharing();
    try {
      sharing.access = await this._hass.callWS({ type: ACCESS_DOMAIN + "/access", entity_id: entity });
    } catch (error) {
      sharing.message = requestErrorMessage(error);
      sharing.error = true;
    } finally {
      sharing.busy = false;
      if (this._sharing === sharing) this._renderSharing();
    }
  }

  async _copySharedSchedule(sharing) {
    if (this._hass?.user?.is_admin !== true || sharing.busy) return;
    sharing.busy = true;
    sharing.message = "";
    this._renderSharing();
    try {
      const { entity_id: entity } = await this._hass.callWS({
        type: ACCESS_DOMAIN + "/copy_native",
        entity_id: sharing.entity,
      });
      if (!isSharedSchedule(entity)) throw new Error("Invalid shared schedule.");
      if (sharing !== this._sharing) return;
      const config = { ...this._config, entity, manage_schedule: true };
      delete config.target;
      delete config.automation_id;
      this._dispatchConfig(config);
      this._form.data = { ...EDITOR_DEFAULTS, ...config };
      this._renderExtras();
    } catch (error) {
      sharing.message = requestErrorMessage(error);
      sharing.error = true;
    } finally {
      sharing.busy = false;
      if (sharing === this._sharing) this._renderSharing();
    }
  }

  async _saveSharing(sharing) {
    if (this._hass?.user?.is_admin !== true || sharing.busy || !sharing.access) return;
    const t = translationFor(this._config, this._hass);
    const { mode, user_ids, access_revision } = sharing.access;
    sharing.busy = true;
    sharing.message = "";
    this._renderSharing();
    try {
      const result = await this._hass.callWS({
        type: ACCESS_DOMAIN + "/set_access",
        entity_id: sharing.entity,
        mode,
        user_ids: mode === "users" ? user_ids : [],
        access_revision,
      });
      sharing.access.access_revision = result.access_revision;
      sharing.message = t.sharedAccessSaved;
      sharing.error = false;
    } catch (error) {
      sharing.message = requestErrorMessage(error);
      sharing.error = true;
    } finally {
      sharing.busy = false;
      if (sharing === this._sharing) this._renderSharing();
    }
  }

  _renderSharing() {
    const section = this._extras?.querySelector("[data-sharing]");
    if (!section || this._hass?.user?.is_admin !== true) return;
    const t = translationFor(this._config, this._hass);
    const entity = this._config?.entity;
    const sharing = this._sharing?.entity === entity ? this._sharing : null;
    const heading = `<h4>${esc(t.sharedTitle)}</h4>`;
    if (!entity || (!isSharedSchedule(entity) && !entity.startsWith("schedule."))) {
      section.innerHTML = "";
      return;
    }
    if (!sharing) {
      section.innerHTML = heading + `<p>${esc(t.sharedIntegrationRequired)}</p>`;
      return;
    }
    const message = sharing.message
      ? `<div class="editor-status${sharing.error ? " error" : ""}" role="status">${esc(sharing.message)}</div>`
      : "";
    if (!isSharedSchedule(entity)) {
      section.innerHTML = heading + `<p>${esc(t.sharedCopyHint)}</p>
        <button type="button" class="editor-btn" data-copy-shared ${sharing.busy ? "disabled" : ""}>${esc(t.sharedCopy)}</button>${message}`;
      section.querySelector("[data-copy-shared]").addEventListener("click", () => this._copySharedSchedule(sharing));
      return;
    }
    if (!sharing.access) {
      section.innerHTML = heading + (message || `<p>${esc(t.sharedLoading)}</p>`);
      return;
    }
    const { mode, users, user_ids } = sharing.access;
    const labels = { admins: t.sharedAdmins, users: t.sharedUsers, all: t.sharedAll };
    const isBusy = sharing.busy ? "disabled" : "";
    const selectedUsers = mode === "users"
      ? `<fieldset><legend>${esc(t.sharedUsers)}</legend>${users.map(({ id, name }) => `
        <label><input type="checkbox" data-shared-user value="${esc(id)}"
          ${user_ids.includes(id) ? "checked" : ""} ${isBusy}> ${esc(name)}</label>`).join("") ||
        `<p>${esc(t.sharedNoUsers)}</p>`}</fieldset>`
      : "";
    section.innerHTML = heading + `<label>${esc(t.sharedWho)}
      <select data-shared-mode ${isBusy}>${Object.entries(labels).map(([key, label]) => `
        <option value="${key}" ${key === mode ? "selected" : ""}>${esc(label)}</option>`).join("")}</select></label>
      ${selectedUsers}<p>${esc(t.sharedMigrationHint)}</p>
      <button type="button" class="editor-btn" data-save-sharing
        ${isBusy || (mode === "users" && !user_ids.length) ? "disabled" : ""}>${esc(t.sharedSaveAccess)}</button>${message}`;
    section.querySelector("[data-shared-mode]").addEventListener("change", (event) => {
      sharing.access.mode = event.target.value;
      sharing.message = "";
      this._renderSharing();
      section.querySelector("[data-shared-mode]").focus();
    });
    section.querySelectorAll("[data-shared-user]").forEach((input) => {
      input.addEventListener("change", () => {
        sharing.access.user_ids = Array.from(section.querySelectorAll("[data-shared-user]:checked"), (item) => item.value);
        section.querySelector("[data-save-sharing]").disabled = !sharing.access.user_ids.length;
      });
    });
    section.querySelector("[data-save-sharing]").addEventListener("click", () => this._saveSharing(sharing));
  }

  _renderExtras() {
    if (!this._extras) return;
    const t = translationFor(this._config, this._hass);
    const admin = this._hass?.user?.is_admin === true;
    this._renderedAdmin = admin;
    const automationId = this._config?.manage_schedule && this._config?.entity
      ? automationIdFor(this._config)
      : "";
    const remove = admin && automationId && hasTarget(this._config.target)
      ? `<button type="button" class="editor-btn danger" data-remove-control>${esc(t.automationRemove)}</button>`
      : "";
    this._extras.innerHTML = `
      <style>
        .schedule-editor-extra{margin-top:16px;padding-top:16px;border-top:1px solid var(--divider-color)}
        .schedule-editor-extra h4{margin:0 0 10px;font-size:14px}
        .create-row{display:grid;grid-template-columns:minmax(120px,1fr) minmax(120px,1fr) auto;gap:8px;align-items:end}
        .create-row label{display:flex;flex-direction:column;gap:4px;font-size:12px;color:var(--secondary-text-color)}
        .create-row input{box-sizing:border-box;min-height:40px;padding:8px;border:1px solid var(--divider-color);border-radius:8px;background:var(--card-background-color);color:var(--primary-text-color);font:inherit}
        .editor-btn{min-height:40px;padding:7px 12px;border:1px solid var(--divider-color);border-radius:8px;background:var(--card-background-color);color:var(--primary-text-color);font:inherit;cursor:pointer}
        .editor-btn.primary{background:var(--primary-color);border-color:var(--primary-color);color:var(--text-primary-color,#fff)}
        .editor-btn.danger{color:var(--error-color,#db4437)}
        .automation-meta,.editor-status{margin-top:8px;font-size:12px;color:var(--secondary-text-color);line-height:1.4}
        .editor-status.error{color:var(--error-color,#db4437)}
        [data-sharing]{margin-top:16px;padding-top:16px;border-top:1px solid var(--divider-color)}
        [data-sharing] label{display:block;margin-bottom:6px}
        [data-sharing] select{margin-inline-start:8px;min-height:36px;font:inherit;color-scheme:light dark}
        [data-sharing] fieldset{margin-block:10px;border:1px solid var(--divider-color)}
        [data-sharing] p{font-size:12px;color:var(--secondary-text-color)}
        @media(max-width:500px){.create-row{grid-template-columns:1fr}}
      </style>
      <div class="schedule-editor-extra">
        ${admin ? `
          <h4>${esc(t.createScheduleTitle)}</h4>
          <div class="create-row">
            <label>${esc(t.createScheduleName)}<input data-create-name maxlength="80"></label>
            <label>${esc(t.createScheduleIcon)}<input data-create-icon placeholder="mdi:calendar-clock" maxlength="80"></label>
            <button type="button" class="editor-btn primary" data-create-schedule>${esc(t.createScheduleButton)}</button>
          </div>
          ${automationId ? `<div class="automation-meta">${esc(interpolate(t.automationId, { id: automationId }))}</div>` : ""}
          <div class="editor-status${this._statusError ? " error" : ""}" data-automation-status>${esc(this._status)}</div>
          ${remove}
          <div data-sharing></div>
        ` : `<div class="editor-status">${esc(t.managementAdminOnly)}</div>`}
      </div>`;
    this._extras.querySelector("[data-create-schedule]")?.addEventListener("click", () => this._createSchedule());
    this._extras.querySelector("[data-remove-control]")?.addEventListener("click", () => this._removeControl());
    this._refreshAutomationStatus();
    this._renderSharing();
    this._loadSharing();
  }

  _render() {
    const t = translationFor(this._config, this._hass);
    this._renderedLanguage = resolveLanguage(this._config, this._hass);
    if (!this._form) {
      this._form = document.createElement("ha-form");
      this._form.addEventListener("value-changed", (event) => this._handleFormChange(event));
      this.appendChild(this._form);
      this._extras = document.createElement("div");
      this.appendChild(this._extras);
    }
    this._form.computeLabel = (schema) => t[EDITOR_LABEL_KEYS[schema.name]] || schema.name;
    this._form.hass = this._hass;
    this._form.schema = createEditorSchema(t, this._hass?.user?.is_admin === true);
    this._form.data = { ...EDITOR_DEFAULTS, ...this._config };
    this._renderExtras();
  }
}

customElements.define("schedule-timeline-card", ScheduleTimelineCard);
customElements.define("schedule-timeline-card-editor", ScheduleTimelineCardEditor);

window.customCards = window.customCards || [];
window.customCards.push({
  type: "schedule-timeline-card",
  name: "Schedule Timeline Card",
  description: translationFor().cardDescription,
});

console.info(`%c SCHEDULE-TIMELINE-CARD %c v${CARD_VERSION} `, "color:#fff;background:#43a047;font-weight:500", "color:#43a047");
