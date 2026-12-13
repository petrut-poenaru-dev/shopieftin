/**
 * Datele de identificare ale vânzătorului (Legea 365/2002 art. 5, OUG 34/2014).
 * Câmpurile goale nu se afișează nicăieri pe site. Completează-le când există
 * (denumire firmă, CUI, nr. Registrul Comerțului, sediu, e-mail) și apar automat
 * în footer, pe pagina de contact, în Termeni și condiții și în Politica de confidențialitate.
 */
export const COMPANY = {
  name: '',
  cui: '',
  regCom: '',
  address: '',
  email: '',
  phone: '0757 600 008',
  site: 'ShopIeftin',
  updated: '13.12.2026',
};

/** Firma, sediul, CUI și Reg. Com. – doar cele completate, separate prin virgulă. */
export const COMPANY_ID_LINE = [
  COMPANY.name,
  COMPANY.address && `sediu: ${COMPANY.address}`,
  COMPANY.cui && `CUI ${COMPANY.cui}`,
  COMPANY.regCom && `Reg. Com. ${COMPANY.regCom}`,
].filter(Boolean).join(', ');
