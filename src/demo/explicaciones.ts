// Texto de las tarjetas "Qué riesgo mitiga" de cada ventana.

export interface Explicacion {
  titulo: string
  mitiga: string
  como: string[]
}

export const EXPLICACION_INICIO: Explicacion = {
  titulo: 'Vista general del funnel',
  mitiga:
    'Solicitudes que se quedan quietas sin que nadie lo note. Antes, el estado de cada crédito estaba repartido en un Google Sheet de más de 40 columnas y 5 pestañas, y para saber quién tenía la pelota había que preguntar.',
  como: [
    'Cada solicitud tiene una sola etapa activa, calculada a partir de los datos y no marcada a mano.',
    'Cada etapa tiene un responsable visible, así nada queda sin dueño.',
    'Los indicadores de riesgo, mora y desembolsos vencidos se recalculan con cada sincronización.',
  ],
}

export const EXPLICACION_ETAPA: Record<number, Explicacion> = {
  1: {
    titulo: 'Etapa 1 · Aprobación',
    mitiga:
      'Solicitudes que esperan días una decisión de crédito mientras el cliente y el partner se enfrían.',
    como: [
      'Cualquier estado que no sea uno de los "Aprobado" conocidos cae aquí. Si alguien agrega un valor nuevo al dropdown, la solicitud nunca se cuela a las etapas siguientes.',
      'El estado se cambia aquí mismo y se escribe en Supabase y en el Sheet de forma síncrona.',
    ],
  },
  2: {
    titulo: 'Etapa 2 · Firma de contrato',
    mitiga:
      'Seguir con el proceso sin contrato firmado: sin contrato no hay una obligación que se pueda cobrar.',
    como: [
      'La solicitud solo avanza cuando existe la URL del contrato firmado.',
      'El botón de WhatsApp le arma al vendedor un mensaje con el link de firma listo para reenviarlo al cliente.',
    ],
  },
  3: {
    titulo: 'Etapa 3 · Certificado',
    mitiga:
      'Activar créditos sin el certificado de respaldo completo, que es un riesgo documental y de cumplimiento.',
    como: [
      'Si un préstamo se activa sin certificado, aparece en Riesgos como "Falta certificado".',
    ],
  },
  4: {
    titulo: 'Etapa 4 · Data de máquina',
    mitiga:
      'Una garantía mobiliaria sobre un bien mal identificado. Sin tipo, referencia, serie y valor, la GM no se puede inscribir y la garantía no se puede ejecutar.',
    como: [
      'Solo aplica a créditos con GM. La solicitud no avanza hasta que estén los 4 campos.',
      'La edición es en línea: completa los campos y la solicitud pasa sola a la etapa 5.',
      'Un préstamo que ya tiene LOAN ID pero le falta la data de máquina se queda aquí bloqueado, no pasa a Desembolso.',
    ],
  },
  5: {
    titulo: 'Etapa 5 · Firma de GM',
    mitiga:
      'Entregar dinero sin la garantía firmada. Es el riesgo de mayor pérdida potencial del proceso.',
    como: [
      'Aunque el préstamo ya esté activado, si la GM no está firmada se muestra aquí y no en "Desembolso".',
      'Si se desembolsa de todas formas, se dispara el riesgo crítico "Desembolsado sin GM".',
    ],
  },
  6: {
    titulo: 'Etapa 6 · Activación y entrega',
    mitiga:
      'Activar un crédito por una máquina que el cliente nunca recibió, ya sea por una entrega fallida o por fraude del partner.',
    como: [
      'Checklist con evidencia: acta de entrega, fotos de la máquina y del local, y confirmación del cliente por WhatsApp.',
      'Si el cliente responde "No he recibido máquina", la fila se pone roja y se dispara el riesgo de mayor severidad.',
      '"Activar" crea el préstamo mediante un webhook de Make, y la solicitud pasa a Desembolso.',
    ],
  },
  7: {
    titulo: 'Etapa 7 · Desembolso',
    mitiga:
      'Pagarle tarde al partner, lo que deteriora la relación comercial, o desembolsar sin haber cumplido los pasos anteriores.',
    como: [
      'Los desembolsos que pasan su fecha aproximada aparecen en Riesgos con los días de retraso.',
      'Cuando el desembolso se marca como hecho, el préstamo pasa a Cobranza y se calcula su primera fecha de pago.',
    ],
  },
  8: {
    titulo: 'Etapa 8 · Cobranza',
    mitiga:
      'Mora que crece sin seguimiento. Cada día de mora reduce la probabilidad de recuperar la cartera.',
    como: [
      'Filtra por estado (al día, vence hoy, en mora) para priorizar la gestión del día.',
      'El detalle de cada préstamo muestra el historial de pagos dividido en capital, intereses, comisión e IVA.',
    ],
  },
}

export const EXPLICACION_RIESGOS: Explicacion = {
  titulo: 'Detección de pasos saltados',
  mitiga:
    'Errores de proceso que se descubren semanas después, cuando el dinero ya salió. Cada regla compara lo que debió pasar con lo que pasó realmente.',
  como: [
    'Hay 7 reglas, ordenadas por severidad: lo más grave aparece arriba.',
    'Los préstamos anteriores a la migración (legacy) se marcan aparte y se pueden ocultar. Sus huecos de datos son conocidos y no son pasos que alguien se haya saltado.',
    'Cada riesgo tiene un responsable al que hay que notificar.',
  ],
}

export const DESCRIPCION_TIPO_RIESGO: Record<string, string> = {
  cliente_niega_recepcion: 'El partner reportó la entrega, pero el cliente dice que no recibió la máquina. Requiere revisión humana antes de activar.',
  desembolsado_sin_gm_firmada: 'El dinero ya salió y la garantía mobiliaria nunca se firmó. El préstamo queda sin garantía ejecutable.',
  activado_sin_gm_firmada: 'Se activó con la GM pendiente. Hay que frenar el desembolso hasta que se firme.',
  activado_sin_data_maquina: 'Se activó sin identificar bien la máquina, así que la GM no se puede inscribir.',
  activado_sin_certificado: 'Se activó sin el certificado de respaldo completo.',
  desembolso_vencido_pendiente: 'Pasó la fecha prometida al partner y el desembolso sigue pendiente.',
  loan_sin_registro_desembolso: 'Hay un LOAN ID sin fila de desembolso: es un problema de integridad de datos en la sincronización.',
}

export const EXPLICACION_STATS: Explicacion = {
  titulo: 'Cartera por partner',
  mitiga:
    'Depender de un partner cuya cartera se está deteriorando sin verlo a tiempo, y no tener visibilidad de cuánto se concentra en cada uno.',
  como: [
    'El total desembolsado se puede filtrar por la fecha real de desembolso. La mora siempre muestra el estado de hoy.',
    '"Agrupar por alias" junta las razones sociales distintas de una misma marca.',
  ],
}

export const EXPLICACION_DETALLE: Explicacion = {
  titulo: 'Expediente del crédito',
  mitiga:
    'Auditorías y reclamos que obligan a reconstruir la historia de un crédito saltando entre 5 pestañas del Sheet.',
  como: [
    'Una línea de tiempo con las 8 etapas. Los nodos en ámbar marcan etapas que se saltaron.',
    'Contrato, GM, máquina, evidencia de entrega, desembolso y pagos, todo en una sola vista.',
  ],
}
