export interface TeamMember {
  id: string;
  name: string;
  roleDe: string;
  roleEn: string;
  roleEs: string;
  /** Optional photo in /public. Falls back to initials. */
  photoUrl?: string;
  /**
   * The person agreed in writing to appear on the website (DSGVO Art. 6(1)(a)).
   * Members with `false` are never rendered.
   */
  consentToPublish: boolean;
}

/**
 * TODO-DANIEL: añadir aquí a cada persona del equipo. Poner `consentToPublish: true`
 * solo cuando esa persona haya dado su consentimiento por escrito para salir en
 * la web, y con el cargo que de verdad tenga en ese momento.
 */
export const TEAM: TeamMember[] = [
  {
    id: 'daniel-garrido',
    name: 'Daniel Garrido',
    roleDe: 'Gründer',
    roleEn: 'Founder',
    roleEs: 'Fundador',
    consentToPublish: true,
  },
];

export const PUBLISHED_TEAM = TEAM.filter((m) => m.consentToPublish);
