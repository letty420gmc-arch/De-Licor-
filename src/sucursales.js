// Branches, with opening hours in minutes from midnight; index 0 is Sunday and values over 1440 close after midnight.
const std = [[600, 1320], ...Array(6).fill([540, 1440])];
export const BRANCHES = [
  { id: 'lasalle', name: 'La Salle', addr: '2do anillo, Av. Cristóbal de Mendoza y Av. La Salle', wa: '59176688887', hours: [[600, 1320], [540, 1440], [540, 1440], [540, 1440], [540, 1440], [540, 1470], [540, 1470]], map: 'DeLicor+La+Salle+Santa+Cruz+de+la+Sierra' },
  { id: 'velarde', name: 'Velarde', addr: 'Av. Velarde esq. Ana Barba 414', wa: '59176870000', hours: std, map: 'DeLicor+Velarde+Santa+Cruz+de+la+Sierra' },
  { id: 'banzer', name: 'Banzer', addr: 'Av. Cristo Redentor, entre 5to y 6to anillo', wa: '59164542662', hours: [[600, 1440], ...Array(6).fill([540, 1440])], map: 'DeLicor+Banzer+Santa+Cruz+de+la+Sierra' },
  { id: 'remanso', name: 'Remanso', addr: 'Zona El Remanso', wa: '59176677888', hours: std, map: 'DeLicor+Remanso+Santa+Cruz+de+la+Sierra' },
];
