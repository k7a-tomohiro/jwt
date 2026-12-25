/** Español */
import type { Messages } from './en';

export const es: Messages = {
  site: {
    title: 'JWT Debugger',
    description: 'Decodifica, codifica y verifica JWT íntegramente en tu navegador',
    menuLabel: 'Menú principal',
    menu: {
      decoder: 'Decodificador',
      decoderDesc: 'Analiza y verifica un JWT',
      encoder: 'Codificador',
      encoderDesc: 'Crea y firma un JWT',
      jwtSpec: 'Especificación de JWT',
      jwtSpecDesc: 'Estructura y uso seguro',
      urlSpec: 'Parámetros de URL',
      urlSpecDesc: 'Rellena valores mediante enlaces',
    },
    notice:
      'Todo se procesa en tu navegador. Los tokens y las claves nunca se envían a ningún sitio.',
    settings: {
      language: 'Idioma',
      theme: 'Tema',
      themeSystem: 'Sistema',
      themeLight: 'Claro',
      themeDark: 'Oscuro',
    },
    specLinks: 'Especificaciones:',
    backToTool: 'Volver a JWT Debugger',
  },
  docs: {
    jwtSpecTitle: 'Especificación de JWT - JWT Debugger',
    jwtSpecDescription: 'Explicación de la especificación JWT (JSON Web Token)',
    urlSpecTitle: 'Parámetros de URL - JWT Debugger',
    urlSpecDescription: 'Especificación de los parámetros de URL de JWT Debugger',
  },
  decoder: {
    panelLabel: 'Decodificador',
    encodedTitle: 'JWT codificado',
    share: 'Copiar enlace para compartir',
    clear: 'Borrar',
    editInEncoder: 'Editar en el codificador',
    tokenLabel: 'JWT codificado',
    tokenPlaceholder: 'Pega aquí un JWT',
    shareNote: 'Los enlaces para compartir contienen solo el token, nunca la clave.',
    header: 'Encabezado',
    headerDetails: 'Descripción de los parámetros',
    payload: 'Carga útil',
    payloadDetails: 'Descripción de los claims',
    verifyTitle: 'Verificación de la firma',
    tokenValid: 'Es un JWT bien formado',
    tokenHasWarnings: 'Decodificado (con advertencias de la especificación)',
    noAlg: 'El encabezado no tiene alg, por lo que no se puede verificar la firma',
    algInvalid: 'alg no es una cadena, por lo que no se puede verificar la firma',
    algNone: 'alg es none, por lo que no hay firma que verificar',
    verifyIdle: 'Introduce una clave para verificar la firma',
    verifyValid: 'Firma verificada',
    verifyInvalid: 'Firma no válida',
    verifyError: (detail) => `No se pudo verificar: ${detail}`,
  },
  encoder: {
    panelLabel: 'Codificador',
    header: 'Encabezado',
    algorithm: 'Algoritmo',
    algGroups: {
      mldsa: 'ML-DSA (poscuántico)',
      none: 'Sin firma',
    },
    headerLabel: 'JSON del encabezado',
    payload: 'Carga útil',
    setIat: 'iat = ahora',
    setExp: 'exp = dentro de 1 hora',
    payloadLabel: 'JSON de la carga útil',
    keyTitle: 'Clave de firma',
    outputTitle: 'JWT generado',
    share: 'Copiar enlace para compartir',
    copy: 'Copiar',
    openInDecoder: 'Verificar en el decodificador',
    shareNote:
      'Los enlaces para compartir contienen solo el encabezado y la carga útil, nunca la clave.',
    signedWithoutAlg: (alg) =>
      `El encabezado no tiene alg, así que el token se firmó con el algoritmo seleccionado ${alg}. Los destinatarios deben conocer el algoritmo de antemano`,
    signError: (detail) => `No se pudo firmar: ${detail}`,
    headerInvalid: (detail) => `JSON del encabezado no válido: ${detail}`,
    payloadInvalid: (detail) => `JSON de la carga útil no válido: ${detail}`,
  },
  keyPanel: {
    secretLabel: 'Secreto',
    secretBase64: 'Codificado en Base64',
    secretDecoded: (variant, bytes) =>
      `Decodificado como ${variant}: ${bytes} bytes (${bytes * 8} bits)`,
    publicKeyLabel: 'Clave pública (PEM / JWK / JWKS / certificado X.509)',
    privateKeyLabel: 'Clave privada (PKCS#8 PEM / JWK)',
    generatedPublicKeyLabel: 'Clave pública correspondiente (para verificación)',
    generateKeyPair: 'Generar par de claves de ejemplo',
    generating: 'Generando…',
  },
  common: {
    unsupportedAlg: (alg) => `El algoritmo ${alg} no es compatible`,
    algUnavailable: (alg) =>
      `Este navegador no es compatible con ${alg} (sin soporte de WebCrypto). Prueba con un navegador más reciente`,
    unavailableSuffix: ' (no compatible con este navegador)',
    copied: 'Copiado',
    copyFailed: 'No se pudo copiar',
    specPrefix: 'Especificación: ',
    dateOutOfRange: 'No se puede convertir en una fecha',
    notJsonObject: 'No es un objeto JSON',
    withDetail: (message, detail) => `${message} (${detail})`,
    withReason: (message, reason) => `${message}: ${reason}`,
    describeChar: (char) =>
      char === ' ' || char === '\u3000'
        ? 'un espacio'
        : char === '\t'
          ? 'una tabulación'
          : `"${char}"`,
  },
  decodeErrors: {
    empty: 'Pega un JWT',
    jwe: 'JWE (JWT cifrado) no es compatible',
    'segment-count': 'Un JWT debe constar de tres segmentos: encabezado.carga útil.firma',
    'header-encoding': 'El encabezado no es base64url válido',
    'header-json': 'El encabezado no es JSON válido',
    'header-not-object': 'El encabezado no es un objeto JSON',
    'payload-encoding': 'La carga útil no es base64url (UTF-8) válido',
    'signature-encoding': 'La firma no es base64url válido',
  },
  keyErrors: {
    empty: 'No se ha introducido ninguna clave',
    base64: 'El secreto no es base64 válido',
    'unsupported-pem':
      'Este formato PEM no es compatible. Conviértelo a PKCS#8 / SPKI (p. ej., openssl pkcs8 -topk8 -nocrypt / openssl pkey -pubout)',
    'unknown-format': 'Formato de clave no reconocido (introduce un PEM, JWK o JWKS)',
    'jwk-not-private': 'Para firmar se necesita un JWK privado (que contenga "d" o "priv")',
    'import-failed': 'No se pudo importar la clave',
  },
  base64Errors: {
    'invalid-char': 'Contiene un carácter no permitido en base64',
    'mixed-alphabet':
      'Mezcla caracteres de base64 estándar (+ /) con caracteres de base64url (- _)',
    'bad-length': 'Longitud no válida (el texto base64 parece estar truncado)',
    'bad-padding': 'Posición o cantidad de relleno (=) no válida',
    'non-canonical': 'Último carácter no válido (el texto base64 no termina correctamente)',
  },
  claimDescriptions: {
    iss: 'Emisor (Issuer)',
    sub: 'Sujeto (Subject)',
    aud: 'Audiencia (Audience)',
    exp: 'Fecha de expiración (Expiration Time)',
    nbf: 'No válido antes de (Not Before)',
    iat: 'Fecha de emisión (Issued At)',
    jti: 'JWT ID',
    name: 'Nombre completo',
    given_name: 'Nombre de pila',
    family_name: 'Apellido',
    email: 'Correo electrónico',
    email_verified: 'Correo electrónico verificado',
    auth_time: 'Hora de autenticación',
    nonce: 'Valor para evitar ataques de repetición',
    azp: 'Parte autorizada (Authorized Party)',
    scope: 'Ámbito',
    updated_at: 'Última actualización',
  },
  headerDescriptions: {
    alg: 'Algoritmo de firma',
    typ: 'Tipo de medio del token (normalmente "JWT")',
    cty: 'Tipo de contenido',
    kid: 'ID de la clave',
    jku: 'URL del JWK Set',
    jwk: 'Clave pública (JWK)',
    x5u: 'URL X.509',
    x5c: 'Cadena de certificados X.509',
    x5t: 'Huella digital SHA-1 del certificado X.509',
    'x5t#S256': 'Huella digital SHA-256 del certificado X.509',
    crit: 'Extensiones críticas',
  },
  specWarnings: {
    'alg-missing': () =>
      'El encabezado no tiene alg. alg es un parámetro de encabezado obligatorio',
    'alg-invalid': () => 'alg debe ser una cadena',
    'alg-none': () =>
      'Los tokens con "alg": "none" no están firmados, por lo que no se puede detectar su manipulación. Los destinatarios no deben aceptarlos salvo que se permita explícitamente',
    'none-with-signature': () =>
      'La firma no está vacía aunque "alg" es "none". La firma de un JWS sin proteger debe ser la secuencia de octetos vacía',
    'payload-not-json': () =>
      'La carga útil no es JSON. El conjunto de claims de un JWT debe ser un objeto JSON',
    'payload-not-object': () =>
      'La carga útil no es un objeto JSON. El conjunto de claims de un JWT debe ser un objeto JSON',
    'claim-not-numeric-date': (w) =>
      `${w.claim} debe ser un NumericDate (segundos desde 1970-01-01T00:00:00Z)`,
    'claim-not-string': (w) => `${w.claim} debe ser una cadena`,
    'aud-invalid': () => 'aud debe ser una cadena o un array de cadenas',
    expired: () => 'Este token ha expirado (exp)',
    'not-yet-valid': () => 'Este token todavía no es válido (nbf)',
    'hmac-key-short': (w) =>
      `El secreto tiene ${w.bits} bits. ${w.alg} requiere una clave al menos tan larga como la salida del hash (${w.required} bits)`,
  },
};
