/** Français */
import type { Messages } from './en';

export const fr: Messages = {
  site: {
    title: 'JWT Debugger',
    description: 'Décodez, encodez et vérifiez des JWT entièrement dans votre navigateur',
    menuLabel: 'Menu principal',
    menu: {
      decoder: 'Décodeur',
      decoderDesc: 'Inspecter et vérifier un JWT',
      encoder: 'Encodeur',
      encoderDesc: 'Créer et signer un JWT',
      jwtSpec: 'Spécification JWT',
      jwtSpecDesc: 'Structure et bonnes pratiques',
      urlSpec: 'Paramètres d’URL',
      urlSpecDesc: 'Préremplir via des liens',
    },
    notice:
      'Tout s’exécute dans votre navigateur. Les jetons et les clés ne sont jamais envoyés nulle part.',
    settings: {
      language: 'Langue',
      theme: 'Thème',
      themeSystem: 'Système',
      themeLight: 'Clair',
      themeDark: 'Sombre',
    },
    specLinks: 'Spécifications :',
    backToTool: 'Retour à JWT Debugger',
  },
  docs: {
    jwtSpecTitle: 'Spécification JWT - JWT Debugger',
    jwtSpecDescription: 'Une explication de la spécification JWT (JSON Web Token)',
    urlSpecTitle: 'Paramètres d’URL - JWT Debugger',
    urlSpecDescription: 'Spécification des paramètres d’URL de JWT Debugger',
  },
  decoder: {
    panelLabel: 'Décodeur',
    encodedTitle: 'JWT encodé',
    share: 'Copier le lien de partage',
    clear: 'Effacer',
    editInEncoder: 'Modifier dans l’encodeur',
    tokenLabel: 'JWT encodé',
    tokenPlaceholder: 'Collez un JWT ici',
    shareNote: 'Les liens de partage contiennent uniquement le jeton, jamais la clé.',
    header: 'En-tête',
    headerDetails: 'Description des paramètres',
    payload: 'Charge utile',
    payloadDetails: 'Description des claims',
    verifyTitle: 'Vérification de la signature',
    tokenValid: 'Ce JWT est bien formé',
    tokenHasWarnings: 'Décodé (avec des avertissements de spécification)',
    noAlg: 'L’en-tête ne contient pas d’alg : la signature ne peut pas être vérifiée',
    algInvalid: 'alg n’est pas une chaîne : la signature ne peut pas être vérifiée',
    algNone: 'alg vaut none : il n’y a aucune signature à vérifier',
    verifyIdle: 'Saisissez une clé pour vérifier la signature',
    verifyValid: 'Signature vérifiée',
    verifyInvalid: 'Signature invalide',
    verifyError: (detail) => `Impossible de vérifier : ${detail}`,
  },
  encoder: {
    panelLabel: 'Encodeur',
    header: 'En-tête',
    algorithm: 'Algorithme',
    algGroups: {
      mldsa: 'ML-DSA (post-quantique)',
      none: 'Non sécurisé',
    },
    headerLabel: 'JSON de l’en-tête',
    payload: 'Charge utile',
    setIat: 'iat = maintenant',
    setExp: 'exp = dans 1 heure',
    payloadLabel: 'JSON de la charge utile',
    keyTitle: 'Clé de signature',
    outputTitle: 'JWT généré',
    share: 'Copier le lien de partage',
    copy: 'Copier',
    openInDecoder: 'Vérifier dans le décodeur',
    shareNote:
      'Les liens de partage contiennent uniquement l’en-tête et la charge utile, jamais la clé.',
    signedWithoutAlg: (alg) =>
      `L’en-tête ne contient pas d’alg : le jeton a donc été signé avec l’algorithme sélectionné (${alg}). Les destinataires doivent connaître l’algorithme à l’avance`,
    signError: (detail) => `Impossible de signer : ${detail}`,
    headerInvalid: (detail) => `JSON de l’en-tête invalide : ${detail}`,
    payloadInvalid: (detail) => `JSON de la charge utile invalide : ${detail}`,
  },
  keyPanel: {
    secretLabel: 'Secret',
    secretBase64: 'Encodé en Base64',
    secretDecoded: (variant, bytes) =>
      `Décodé en ${variant} : ${bytes} octets (${bytes * 8} bits)`,
    publicKeyLabel: 'Clé publique (PEM / JWK / JWKS / certificat X.509)',
    privateKeyLabel: 'Clé privée (PEM PKCS#8 / JWK)',
    generatedPublicKeyLabel: 'Clé publique correspondante (pour la vérification)',
    generateKeyPair: 'Générer une paire de clés d’exemple',
    generating: 'Génération…',
  },
  common: {
    unsupportedAlg: (alg) => `L’algorithme ${alg} n’est pas pris en charge`,
    algUnavailable: (alg) =>
      `Ce navigateur ne prend pas en charge ${alg} (non pris en charge par WebCrypto). Essayez un navigateur plus récent`,
    unavailableSuffix: ' (non pris en charge par ce navigateur)',
    copied: 'Copié',
    copyFailed: 'Échec de la copie',
    specPrefix: 'Spécification : ',
    dateOutOfRange: 'Impossible de convertir en date',
    notJsonObject: 'Ce n’est pas un objet JSON',
    withDetail: (message, detail) => `${message} (${detail})`,
    withReason: (message, reason) => `${message} : ${reason}`,
    describeChar: (char) =>
      char === ' ' || char === '\u3000'
        ? 'une espace'
        : char === '\t'
          ? 'une tabulation'
          : `« ${char} »`,
  },
  decodeErrors: {
    empty: 'Collez un JWT',
    jwe: 'Les JWE (JWT chiffrés) ne sont pas pris en charge',
    'segment-count': 'Un JWT doit comporter trois segments : header.payload.signature',
    'header-encoding': 'L’en-tête n’est pas du base64url valide',
    'header-json': 'L’en-tête n’est pas du JSON valide',
    'header-not-object': 'L’en-tête n’est pas un objet JSON',
    'payload-encoding': 'La charge utile n’est pas du base64url (UTF-8) valide',
    'signature-encoding': 'La signature n’est pas du base64url valide',
  },
  keyErrors: {
    empty: 'Aucune clé saisie',
    base64: 'Le secret n’est pas du base64 valide',
    'unsupported-pem':
      'Ce format PEM n’est pas pris en charge. Convertissez-le en PKCS#8 / SPKI (par ex. openssl pkcs8 -topk8 -nocrypt / openssl pkey -pubout)',
    'unknown-format': 'Format de clé non reconnu (saisissez un PEM, un JWK ou un JWKS)',
    'jwk-not-private': 'La signature nécessite un JWK privé (contenant "d" ou "priv")',
    'import-failed': 'Impossible d’importer la clé',
  },
  base64Errors: {
    'invalid-char': 'Contient un caractère non autorisé en base64',
    'mixed-alphabet':
      'Mélange des caractères base64 standard (+ /) et des caractères base64url (- _)',
    'bad-length': 'Longueur invalide (le texte base64 semble tronqué)',
    'bad-padding': 'Position ou nombre de caractères de remplissage (=) invalide',
    'non-canonical': 'Dernier caractère invalide (le texte base64 ne se termine pas correctement)',
  },
  claimDescriptions: {
    iss: 'Émetteur (Issuer)',
    sub: 'Sujet (Subject)',
    aud: 'Audience',
    exp: 'Date d’expiration (Expiration Time)',
    nbf: 'Pas avant (Not Before)',
    iat: 'Date d’émission (Issued At)',
    jti: 'JWT ID',
    name: 'Nom complet',
    given_name: 'Prénom',
    family_name: 'Nom de famille',
    email: 'Adresse e-mail',
    email_verified: 'Adresse e-mail vérifiée',
    auth_time: 'Heure d’authentification',
    nonce: 'Valeur destinée à empêcher les attaques par rejeu',
    azp: 'Partie autorisée (Authorized Party)',
    scope: 'Portée',
    updated_at: 'Dernière mise à jour',
  },
  headerDescriptions: {
    alg: 'Algorithme de signature',
    typ: 'Type de média du jeton (généralement "JWT")',
    cty: 'Type de contenu',
    kid: 'Identifiant de clé',
    jku: 'URL du JWK Set',
    jwk: 'Clé publique (JWK)',
    x5u: 'URL X.509',
    x5c: 'Chaîne de certificats X.509',
    x5t: 'Empreinte SHA-1 du certificat X.509',
    'x5t#S256': 'Empreinte SHA-256 du certificat X.509',
    crit: 'Extensions critiques',
  },
  specWarnings: {
    'alg-missing': () =>
      'L’en-tête ne contient pas d’alg. alg est un paramètre d’en-tête obligatoire',
    'alg-invalid': () => 'alg doit être une chaîne',
    'alg-none': () =>
      'Les jetons avec "alg": "none" ne sont pas signés : toute altération est donc indétectable. Les destinataires ne doivent pas les accepter sauf autorisation explicite',
    'none-with-signature': () =>
      'La signature n’est pas vide alors que "alg" vaut "none". La signature d’un JWS non sécurisé doit être la séquence d’octets vide',
    'payload-not-json': () =>
      'La charge utile n’est pas du JSON. L’ensemble de claims d’un JWT doit être un objet JSON',
    'payload-not-object': () =>
      'La charge utile n’est pas un objet JSON. L’ensemble de claims d’un JWT doit être un objet JSON',
    'claim-not-numeric-date': (w) =>
      `${w.claim} doit être une NumericDate (nombre de secondes depuis 1970-01-01T00:00:00Z)`,
    'claim-not-string': (w) => `${w.claim} doit être une chaîne`,
    'aud-invalid': () => 'aud doit être une chaîne ou un tableau de chaînes',
    expired: () => 'Ce jeton a expiré (exp)',
    'not-yet-valid': () => 'Ce jeton n’est pas encore valide (nbf)',
    'hmac-key-short': (w) =>
      `Le secret fait ${w.bits} bits. ${w.alg} exige une clé au moins aussi longue que la sortie du hachage (${w.required} bits)`,
  },
};
