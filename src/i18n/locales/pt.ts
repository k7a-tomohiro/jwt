/** Português (Brasil) */
import type { Messages } from './en';

export const pt: Messages = {
  site: {
    title: 'JWT Debugger',
    description: 'Decodifique, codifique e verifique JWTs inteiramente no seu navegador',
    menuLabel: 'Menu principal',
    menu: {
      decoder: 'Decodificador',
      decoderDesc: 'Inspecione e verifique um JWT',
      encoder: 'Codificador',
      encoderDesc: 'Crie e assine um JWT',
      jwtSpec: 'Especificação JWT',
      jwtSpecDesc: 'Estrutura e uso seguro',
      urlSpec: 'Parâmetros de URL',
      urlSpecDesc: 'Preencha valores via links',
    },
    notice:
      'Tudo é executado no seu navegador. Tokens e chaves nunca são enviados para lugar nenhum.',
    settings: {
      language: 'Idioma',
      theme: 'Tema',
      themeSystem: 'Sistema',
      themeLight: 'Claro',
      themeDark: 'Escuro',
    },
    specLinks: 'Especificações:',
    backToTool: 'Voltar ao JWT Debugger',
  },
  docs: {
    jwtSpecTitle: 'Especificação JWT - JWT Debugger',
    jwtSpecDescription: 'Uma explicação da especificação JWT (JSON Web Token)',
    urlSpecTitle: 'Parâmetros de URL - JWT Debugger',
    urlSpecDescription: 'Especificação dos parâmetros de URL do JWT Debugger',
  },
  decoder: {
    panelLabel: 'Decodificador',
    encodedTitle: 'JWT codificado',
    share: 'Copiar link de compartilhamento',
    clear: 'Limpar',
    editInEncoder: 'Editar no codificador',
    tokenLabel: 'JWT codificado',
    tokenPlaceholder: 'Cole um JWT aqui',
    shareNote: 'Os links de compartilhamento contêm apenas o token, nunca a chave.',
    header: 'Cabeçalho',
    headerDetails: 'Descrição dos parâmetros',
    payload: 'Payload',
    payloadDetails: 'Descrição das claims',
    verifyTitle: 'Verificação da assinatura',
    tokenValid: 'Este é um JWT bem formado',
    tokenHasWarnings: 'Decodificado (com avisos de especificação)',
    noAlg: 'O cabeçalho não tem alg, portanto a assinatura não pode ser verificada',
    algInvalid: 'alg não é uma string, portanto a assinatura não pode ser verificada',
    algNone: 'alg é none, portanto não há assinatura para verificar',
    verifyIdle: 'Informe uma chave para verificar a assinatura',
    verifyValid: 'Assinatura verificada',
    verifyInvalid: 'Assinatura inválida',
    verifyError: (detail) => `Não foi possível verificar: ${detail}`,
  },
  encoder: {
    panelLabel: 'Codificador',
    header: 'Cabeçalho',
    algorithm: 'Algoritmo',
    algGroups: {
      mldsa: 'ML-DSA (pós-quântico)',
      none: 'Sem assinatura',
    },
    headerLabel: 'JSON do cabeçalho',
    payload: 'Payload',
    setIat: 'iat = agora',
    setExp: 'exp = daqui a 1 hora',
    payloadLabel: 'JSON do payload',
    keyTitle: 'Chave de assinatura',
    outputTitle: 'JWT gerado',
    share: 'Copiar link de compartilhamento',
    copy: 'Copiar',
    openInDecoder: 'Verificar no decodificador',
    shareNote:
      'Os links de compartilhamento contêm apenas o cabeçalho e o payload, nunca a chave.',
    signedWithoutAlg: (alg) =>
      `O cabeçalho não tem alg, então o token foi assinado com o algoritmo selecionado ${alg}. Os destinatários precisam conhecer o algoritmo de antemão`,
    signError: (detail) => `Não foi possível assinar: ${detail}`,
    headerInvalid: (detail) => `JSON do cabeçalho inválido: ${detail}`,
    payloadInvalid: (detail) => `JSON do payload inválido: ${detail}`,
  },
  keyPanel: {
    secretLabel: 'Segredo',
    secretBase64: 'Codificado em Base64',
    secretDecoded: (variant, bytes) =>
      `Decodificado como ${variant}: ${bytes} bytes (${bytes * 8} bits)`,
    publicKeyLabel: 'Chave pública (PEM / JWK / JWKS / certificado X.509)',
    privateKeyLabel: 'Chave privada (PKCS#8 PEM / JWK)',
    generatedPublicKeyLabel: 'Chave pública correspondente (para verificação)',
    generateKeyPair: 'Gerar par de chaves de exemplo',
    generating: 'Gerando…',
  },
  common: {
    unsupportedAlg: (alg) => `O algoritmo ${alg} não é suportado`,
    algUnavailable: (alg) =>
      `Este navegador não suporta ${alg} (sem suporte do WebCrypto). Tente um navegador mais recente`,
    unavailableSuffix: ' (não suportado por este navegador)',
    copied: 'Copiado',
    copyFailed: 'Falha ao copiar',
    specPrefix: 'Especificação: ',
    dateOutOfRange: 'Não é possível converter em uma data',
    notJsonObject: 'Não é um objeto JSON',
    withDetail: (message, detail) => `${message} (${detail})`,
    withReason: (message, reason) => `${message}: ${reason}`,
    describeChar: (char) =>
      char === ' ' || char === '\u3000'
        ? 'um espaço'
        : char === '\t'
          ? 'uma tabulação'
          : `"${char}"`,
  },
  decodeErrors: {
    empty: 'Cole um JWT',
    jwe: 'JWE (JWT criptografado) não é suportado',
    'segment-count': 'Um JWT deve ser composto por três segmentos: cabeçalho.payload.assinatura',
    'header-encoding': 'O cabeçalho não é base64url válido',
    'header-json': 'O cabeçalho não é um JSON válido',
    'header-not-object': 'O cabeçalho não é um objeto JSON',
    'payload-encoding': 'O payload não é base64url (UTF-8) válido',
    'signature-encoding': 'A assinatura não é base64url válido',
  },
  keyErrors: {
    empty: 'Nenhuma chave informada',
    base64: 'O segredo não é base64 válido',
    'unsupported-pem':
      'Este formato PEM não é suportado. Converta-o para PKCS#8 / SPKI (ex.: openssl pkcs8 -topk8 -nocrypt / openssl pkey -pubout)',
    'unknown-format': 'Formato de chave não reconhecido (informe um PEM, JWK ou JWKS)',
    'jwk-not-private': 'A assinatura requer um JWK privado (contendo "d" ou "priv")',
    'import-failed': 'Não foi possível importar a chave',
  },
  base64Errors: {
    'invalid-char': 'Contém um caractere não permitido em base64',
    'mixed-alphabet':
      'Mistura caracteres do base64 padrão (+ /) com caracteres do base64url (- _)',
    'bad-length': 'Comprimento inválido (o texto base64 parece estar truncado)',
    'bad-padding': 'Posição ou quantidade de preenchimento (=) inválida',
    'non-canonical': 'Último caractere inválido (o texto base64 não termina corretamente)',
  },
  claimDescriptions: {
    iss: 'Emissor (Issuer)',
    sub: 'Assunto (Subject)',
    aud: 'Público (Audience)',
    exp: 'Data de expiração (Expiration Time)',
    nbf: 'Não válido antes de (Not Before)',
    iat: 'Data de emissão (Issued At)',
    jti: 'JWT ID',
    name: 'Nome completo',
    given_name: 'Nome',
    family_name: 'Sobrenome',
    email: 'Endereço de e-mail',
    email_verified: 'E-mail verificado',
    auth_time: 'Momento da autenticação',
    nonce: 'Valor para impedir ataques de repetição (replay)',
    azp: 'Parte autorizada (Authorized Party)',
    scope: 'Escopo',
    updated_at: 'Última atualização',
  },
  headerDescriptions: {
    alg: 'Algoritmo de assinatura',
    typ: 'Tipo de mídia do token (geralmente "JWT")',
    cty: 'Tipo de conteúdo',
    kid: 'ID da chave',
    jku: 'URL do JWK Set',
    jwk: 'Chave pública (JWK)',
    x5u: 'URL X.509',
    x5c: 'Cadeia de certificados X.509',
    x5t: 'Impressão digital SHA-1 do certificado X.509',
    'x5t#S256': 'Impressão digital SHA-256 do certificado X.509',
    crit: 'Extensões críticas',
  },
  specWarnings: {
    'alg-missing': () =>
      'O cabeçalho não tem alg. alg é um parâmetro de cabeçalho obrigatório',
    'alg-invalid': () => 'alg deve ser uma string',
    'alg-none': () =>
      'Tokens com "alg": "none" não são assinados, portanto adulterações não podem ser detectadas. Os destinatários não devem aceitá-los, a menos que isso seja permitido explicitamente',
    'none-with-signature': () =>
      'A assinatura não está vazia, embora "alg" seja "none". A assinatura de um JWS não protegido deve ser a sequência de octetos vazia',
    'payload-not-json': () =>
      'O payload não é JSON. O conjunto de claims de um JWT deve ser um objeto JSON',
    'payload-not-object': () =>
      'O payload não é um objeto JSON. O conjunto de claims de um JWT deve ser um objeto JSON',
    'claim-not-numeric-date': (w) =>
      `${w.claim} deve ser um NumericDate (segundos desde 1970-01-01T00:00:00Z)`,
    'claim-not-string': (w) => `${w.claim} deve ser uma string`,
    'aud-invalid': () => 'aud deve ser uma string ou um array de strings',
    expired: () => 'Este token expirou (exp)',
    'not-yet-valid': () => 'Este token ainda não é válido (nbf)',
    'hmac-key-short': (w) =>
      `O segredo tem ${w.bits} bits. ${w.alg} requer uma chave pelo menos do tamanho da saída do hash (${w.required} bits)`,
  },
};
