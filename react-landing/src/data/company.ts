export const company = {
  legalName: 'Divine Vision Infratech Pvt. Ltd.',
  foundedYear: 2005,
  tagline: 'Townships along the NH-1 corridor, delivered since 2005.',
  compliance: ['RERA'],
  locations: ['Karnal', 'Ganaur', 'Kurukshetra'],
};

/** Years since founding — rolls over on its own each new year. */
export const yearsInOperation = new Date().getFullYear() - company.foundedYear;
