// Copy for the "What this prevents" cards shown on every view.

export interface Explicacion {
  titulo: string
  mitiga: string
  como: string[]
}

export const EXPLICACION_INICIO: Explicacion = {
  titulo: 'Funnel overview',
  mitiga:
    'Applications that stall without anyone noticing. Before this tool, the state of every loan was spread across a Google Sheet with 40+ columns and 5 tabs, and finding out who was on the hook meant asking around.',
  como: [
    'Every application has exactly one active stage, computed from the data instead of set by hand.',
    'Every stage has a visible owner, so nothing is left without one.',
    'Risk, delinquency and overdue-disbursement indicators are recalculated on every sync.',
  ],
}

export const EXPLICACION_ETAPA: Record<number, Explicacion> = {
  1: {
    titulo: 'Stage 1 · Approval',
    mitiga:
      'Applications waiting days for a credit decision while the client and the partner lose interest.',
    como: [
      'Any status that is not one of the known "Approved" values lands here. If someone adds a new value to the dropdown, the application can never slip into later stages.',
      'The status is edited right here and written to Supabase and the Sheet synchronously.',
    ],
  },
  2: {
    titulo: 'Stage 2 · Contract signing',
    mitiga:
      'Moving forward without a signed contract. Without a contract, there is no enforceable obligation.',
    como: [
      'No one drafts the contract by hand: Make builds it from the application data through the ZapSign API and emails it to the client for e-signature.',
      'When the client signs, the signed document syncs back here automatically and the application advances.',
      'The WhatsApp button drafts a message for the sales rep with the signing link, ready to forward to the client.',
    ],
  },
  3: {
    titulo: 'Stage 3 · Certificate',
    mitiga:
      'Activating loans without a complete supporting certificate, which is a documentation and compliance risk.',
    como: [
      'Generated and sent for signature automatically, the same way as the contract (ZapSign API + Make). The signed certificate syncs back here.',
      'If a loan is activated without its certificate, it shows up in Risks as "Missing certificate".',
    ],
  },
  4: {
    titulo: 'Stage 4 · Asset data',
    mitiga:
      'Collateral registered over a poorly identified asset. Without type, model, serial number and value, the lien cannot be registered or enforced.',
    como: [
      'Only applies to loans backed by collateral. The application does not advance until all 4 fields are filled.',
      'Two ways to fill it in: inline right here, or through a form the sales rep receives by email. Whatever they submit lands here automatically.',
      'As soon as all 4 fields are complete, the application moves on to stage 5 by itself.',
      'A loan that already has a LOAN ID but is missing asset data stays blocked here instead of moving to Disbursement.',
    ],
  },
  5: {
    titulo: 'Stage 5 · Collateral signing',
    mitiga:
      'Handing out money without signed collateral. This is the step with the largest potential loss in the whole process.',
    como: [
      'Even if the loan is already activated, it shows here (not in "Disbursement") while the collateral is unsigned.',
      'If it gets disbursed anyway, the critical risk "Disbursed without collateral" fires.',
    ],
  },
  6: {
    titulo: 'Stage 6 · Activation & delivery',
    mitiga:
      'Activating a loan for an asset the client never received, whether because of a failed delivery or partner fraud.',
    como: [
      'Evidence checklist: delivery certificate, photos of the asset and the storefront, and client confirmation via WhatsApp.',
      'If the client replies "I have not received the asset", the row turns red and the highest-severity risk fires.',
      '"Activate" creates the loan through a Make webhook, and the application moves on to Disbursement.',
    ],
  },
  7: {
    titulo: 'Stage 7 · Disbursement',
    mitiga:
      'Paying the partner late, which damages the commercial relationship, or disbursing before the previous steps are done.',
    como: [
      'Disbursements past their expected date show up in Risks with the number of days late.',
      'Once marked as disbursed, the loan moves to Collections and its first due date is calculated.',
    ],
  },
  8: {
    titulo: 'Stage 8 · Collections',
    mitiga:
      'Delinquency that grows without follow-up. Every day overdue lowers the chance of recovering the loan.',
    como: [
      'Filter by status (current, due today, overdue) to prioritize the day’s collection work.',
      'Each loan’s detail shows its payment history split into principal, interest, fees and VAT.',
    ],
  },
}

export const EXPLICACION_RIESGOS: Explicacion = {
  titulo: 'Skipped-step detection',
  mitiga:
    'Process errors discovered weeks later, after the money is already gone. Each rule compares what should have happened with what actually happened.',
  como: [
    '7 rules, sorted by severity: the most serious issues appear first.',
    'Loans from before the migration (legacy) are flagged separately and can be hidden. Their data gaps are known and are not steps anyone skipped.',
    'Each risk has an owner who needs to be notified.',
  ],
}

export const DESCRIPCION_TIPO_RIESGO: Record<string, string> = {
  cliente_niega_recepcion:
    'The partner reported the delivery, but the client says they never received the asset. Needs human review before activating.',
  desembolsado_sin_gm_firmada:
    'The money already went out and the collateral agreement was never signed. The loan has no enforceable collateral.',
  activado_sin_gm_firmada: 'Activated with the collateral still unsigned. Disbursement must be held until it is signed.',
  activado_sin_data_maquina: 'Activated without properly identifying the asset, so the lien cannot be registered.',
  activado_sin_certificado: 'Activated without a complete supporting certificate.',
  desembolso_vencido_pendiente: 'The date promised to the partner has passed and the disbursement is still pending.',
  loan_sin_registro_desembolso:
    'A LOAN ID exists with no disbursement row: a data-integrity problem in the sync.',
}

export const EXPLICACION_STATS: Explicacion = {
  titulo: 'Portfolio by partner',
  mitiga:
    'Depending on a partner whose portfolio is deteriorating without seeing it in time, and not knowing how concentrated the book is in each one.',
  como: [
    'Total disbursed can be filtered by the actual disbursement date. Delinquency always reflects today’s status.',
    '"Group by brand" merges different legal entities that belong to the same brand.',
  ],
}

export const EXPLICACION_DETALLE: Explicacion = {
  titulo: 'Loan file',
  mitiga:
    'Audits and disputes that force you to rebuild a loan’s history by jumping between 5 tabs of a spreadsheet.',
  como: [
    'A timeline with all 8 stages. Amber nodes mark stages that were skipped.',
    'Contract, collateral, asset, delivery evidence, disbursement and payments, all in one view.',
  ],
}

// Short copy for the guided tour of the Funnel tabs.
export const TOUR_ETAPA: Record<number, { quien: string; que: string }> = {
  1: { quien: 'Credit risk', que: 'Credit risk reviews each new application and approves or rejects it.' },
  2: { quien: 'Client / Partner', que: 'The contract is generated and emailed for e-signature automatically (ZapSign + Make). Once signed, it syncs back here.' },
  3: { quien: 'Back office', que: 'The supporting certificate is generated and sent for signature automatically, just like the contract.' },
  4: { quien: 'Operations', que: 'Model, serial number and value of the financed asset. Filled in here, or by the sales rep through an emailed form that syncs automatically.' },
  5: { quien: 'Operations', que: 'The client signs the collateral agreement over the asset.' },
  6: { quien: 'Activations', que: 'Delivery evidence is checked, and then the loan is activated.' },
  7: { quien: 'Treasury', que: 'Treasury pays the partner that sold the asset.' },
  8: { quien: 'Collections', que: 'The client pays monthly installments. Overdue loans show up here.' },
}
