import type { FormPack } from '../types/formPack';
import {
  apexPhotographyPack,
  lumiereMedspaPack,
  northstarAgencyPack,
} from './newSeedPacks';

export { lumiereMedspaPack, apexPhotographyPack, northstarAgencyPack };

/* -------------------------------------------------------------------------- */
/*  PACK 2: DJ & Event Entertainment Pack (PulseWave Style)                   */
/* -------------------------------------------------------------------------- */

const PULSEWAVE_DARK_OVERRIDE = {
  mode: 'dark' as const,
  inputStyle: 'shaded_box' as const,
  palette: {
    pageBg: '#0F161B',
    cardBg: '#162129',
    cardHeaderBg: '#C8A461',
    cardHeaderText: '#0F161B',
    border: '#2B3A45',
    primaryText: '#F4EFE8',
    mutedText: '#9AA8B3',
    accent: '#C8A461',
    inputFill: '#1B2832',
  },
};

export const pulseWaveDjPack: FormPack = {
  id: 'pack-pulsewave-dj',
  name: 'DJ & Event Entertainment Pack',
  industry: 'DJ & Live Event Production',
  description:
    '5-page luxury event DJ pack featuring Photo Hero Split intake, Song Request & Playlist Worksheet, Full Dark Mode Cue Timeline, Blue-Accent DJ Service Contract, and Dark Mode Gear & Setup Checklist.',
  theme: {
    companyName: 'PulseWave Entertainment',
    tagline: 'Curated Open-Format DJs · Architectural Sound & Event Lighting',
    contactLine: '(310) 555-0148  ·  bookings@pulsewaveevents.com  ·  @pulsewave.dj',
    mode: 'light',
    palette: {
      pageBg: '#F9F8F6',
      cardBg: '#FFFFFF',
      cardHeaderBg: '#132029',
      cardHeaderText: '#F5EFE6',
      border: '#D5CFC5',
      primaryText: '#132029',
      mutedText: '#626D76',
      accent: '#C8A461',
      inputFill: '#F4F1EB',
    },
    headingFont: 'Plus Jakarta Sans',
    bodyFont: 'DM Sans',
    inputStyle: 'underline',
    cornerAccent: 'bottom_bar',
  },
  pages: [
    /* --- PAGE 1: DJ INTAKE FORM --- */
    {
      id: 'pw-p1-intake',
      title: 'DJ Event Intake & Vibe Questionnaire',
      subtitle: 'Event Logistics, Musical Direction & Production Preferences',
      size: 'letter',
      headerStyle: 'photo_hero_split',
      footerStyle: 'motif_divider',
      showHeroPhoto: true,
      rows: [
        {
          id: 'pw-p1-r1',
          columns: [
            {
              colSpan: 12,
              cards: [
                {
                  id: 'pw-p1-details',
                  title: 'Client & Event Details',
                  variant: 'header_bar_card',
                  blocks: [
                    {
                      type: 'field_grid',
                      columns: 2,
                      fields: [
                        { name: 'dj_client_names', label: 'Client / Couple Name(s)', type: 'text' },
                        { name: 'dj_event_date', label: 'Event Date', type: 'date' },
                        { name: 'dj_venue_name', label: 'Venue Name & City', type: 'text' },
                        { name: 'dj_guest_count', label: 'Estimated Guest Count', type: 'number' },
                        { name: 'dj_email', label: 'Primary Email', type: 'email' },
                        { name: 'dj_phone', label: 'Mobile Phone', type: 'phone' },
                        { name: 'dj_hours', label: 'Event Start & End Time', type: 'text' },
                        { name: 'dj_planner', label: 'Event Planner / Coordinator', type: 'text' },
                      ],
                    },
                  ],
                },
              ],
            },
          ],
        },
        {
          id: 'pw-p1-r2',
          columns: [
            {
              colSpan: 6,
              cards: [
                {
                  id: 'pw-p1-services',
                  title: 'Services & Production Needed',
                  variant: 'header_bar_card',
                  blocks: [
                    {
                      type: 'checkbox_group',
                      layout: 'vertical',
                      options: [
                        { label: 'Ceremony Sound & Wireless Lapel Mics' },
                        { label: 'Cocktail Hour Curated Background Set' },
                        { label: 'Reception Open-Format DJ + MC Hosting' },
                        { label: 'Architectural Wireless Uplighting' },
                        { label: 'Intelligent Dance Floor Lighting' },
                        { label: 'Custom FX (Cold Sparks / Cloud)', hasFillLine: true },
                      ],
                    },
                  ],
                },
              ],
            },
            {
              colSpan: 6,
              cards: [
                {
                  id: 'pw-p1-vibes',
                  title: 'Music Vibes & Core Genres',
                  variant: 'header_bar_card',
                  blocks: [
                    {
                      type: 'checkbox_group',
                      layout: 'grid_2',
                      options: [
                        { label: 'House / Nu-Disco' },
                        { label: 'R&B & Throwbacks' },
                        { label: '90s / 2000s Hip-Hop' },
                        { label: 'Motown & Classic Soul' },
                        { label: 'Indie / Alt Pop' },
                        { label: 'Latin / Reggaeton' },
                        { label: 'Lounge & Modern Jazz' },
                        { label: 'Top 40 Remixes' },
                        { label: 'Afrobeats / Amapiano' },
                        { label: 'Other', hasFillLine: true },
                      ],
                    },
                  ],
                },
              ],
            },
          ],
        },
        {
          id: 'pw-p1-r3',
          columns: [
            {
              colSpan: 12,
              cards: [
                {
                  id: 'pw-p1-energy',
                  title: 'Desired Crowd Energy Profile',
                  variant: 'tinted_callout',
                  blocks: [
                    {
                      type: 'checkbox_group',
                      layout: 'grid_4',
                      options: [
                        { label: 'Refined Lounge & Cocktail' },
                        { label: 'Warm & Nostalgic Sing-Alongs' },
                        { label: 'Packed High-Energy Dance Floor' },
                        { label: 'Late-Night Club & Festival Set' },
                      ],
                    },
                    {
                      type: 'ruled_notes',
                      fieldName: 'dj_vibe_notes',
                      lineCount: 3,
                      mode: 'lined',
                    },
                  ],
                },
              ],
            },
          ],
        },
      ],
    },

    /* --- PAGE 2: SONG REQUEST & PLAYLIST WORKSHEET --- */
    {
      id: 'pw-p2-playlist',
      title: 'Song Request & Playlist Worksheet',
      subtitle: 'Curated Must-Play Anthems, Do-Not-Play Boundaries & Formal Moments',
      size: 'letter',
      headerStyle: 'compact_banner',
      footerStyle: 'motif_divider',
      showHeroPhoto: false,
      rows: [
        {
          id: 'pw-p2-r1',
          columns: [
            {
              colSpan: 12,
              cards: [
                {
                  id: 'pw-p2-event-strip',
                  variant: 'strip_bar',
                  blocks: [
                    {
                      type: 'field_grid',
                      columns: 4,
                      fields: [
                        { name: 'pl_client', label: 'Client', type: 'text', inlineLabel: true },
                        { name: 'pl_date', label: 'Date', type: 'date', inlineLabel: true },
                        { name: 'pl_spotify', label: 'Playlist URL', type: 'text', inlineLabel: true },
                        { name: 'pl_explicit', label: 'Clean Only?', type: 'text', inlineLabel: true },
                      ],
                    },
                  ],
                },
              ],
            },
          ],
        },
        {
          id: 'pw-p2-r2',
          columns: [
            {
              colSpan: 6,
              cards: [
                {
                  id: 'pw-p2-must-play',
                  title: 'Must-Play Songs',
                  variant: 'header_bar_card',
                  blocks: [
                    {
                      type: 'fillable_table',
                      rowCount: 10,
                      columns: [
                        { header: 'Song Title', widthPct: 56, align: 'left' },
                        { header: 'Artist / Version', widthPct: 44, align: 'left' },
                      ],
                    },
                  ],
                },
              ],
            },
            {
              colSpan: 6,
              cards: [
                {
                  id: 'pw-p2-do-not-play',
                  title: 'Do-Not-Play List',
                  variant: 'header_bar_card',
                  blocks: [
                    {
                      type: 'fillable_table',
                      rowCount: 10,
                      columns: [
                        { header: 'Song / Artist / Genre', widthPct: 60, align: 'left' },
                        { header: 'Strict / Note', widthPct: 40, align: 'left' },
                      ],
                    },
                  ],
                },
              ],
            },
          ],
        },
        {
          id: 'pw-p2-r3',
          columns: [
            {
              colSpan: 12,
              cards: [
                {
                  id: 'pw-p2-special-dances',
                  title: 'Special Dances & Key Formal Track Cues',
                  variant: 'tinted_callout',
                  blocks: [
                    {
                      type: 'field_grid',
                      columns: 2,
                      fields: [
                        { name: 'sd_processional', label: 'Processional / Walk-In Song', type: 'text' },
                        { name: 'sd_grand_entrance', label: 'Grand Entrance Track', type: 'text' },
                        { name: 'sd_first_dance', label: 'First Dance (Title & Artist)', type: 'text' },
                        { name: 'sd_parent_1', label: 'Parent Dance #1', type: 'text' },
                        { name: 'sd_parent_2', label: 'Parent Dance #2', type: 'text' },
                        { name: 'sd_last_dance', label: 'Cake Cutting / Last Dance Track', type: 'text' },
                      ],
                    },
                  ],
                },
              ],
            },
          ],
        },
      ],
    },

    /* --- PAGE 3: EVENT & RECEPTION CUE TIMELINE (FULL DARK MODE) --- */
    {
      id: 'pw-p3-timeline',
      title: 'Event & Reception Cue Timeline',
      subtitle: 'Master Run-of-Show Audio Cues, Announcements & Lighting Transitions',
      size: 'letter',
      headerStyle: 'dark_emblem_hero',
      footerStyle: 'motif_divider',
      showHeroPhoto: true,
      themeOverrides: PULSEWAVE_DARK_OVERRIDE,
      rows: [
        {
          id: 'pw-p3-r1',
          columns: [
            {
              colSpan: 12,
              cards: [
                {
                  id: 'pw-p3-showcall',
                  variant: 'strip_bar',
                  blocks: [
                    {
                      type: 'field_grid',
                      columns: 4,
                      fields: [
                        { name: 'tl_load_in', label: 'Load-In', type: 'text', inlineLabel: true },
                        { name: 'tl_soundcheck', label: 'Soundcheck', type: 'text', inlineLabel: true },
                        { name: 'tl_lead_dj', label: 'Lead DJ / MC', type: 'text', inlineLabel: true },
                        { name: 'tl_coordinator', label: 'Venue Lead', type: 'text', inlineLabel: true },
                      ],
                    },
                  ],
                },
              ],
            },
          ],
        },
        {
          id: 'pw-p3-r2',
          columns: [
            {
              colSpan: 12,
              cards: [
                {
                  id: 'pw-p3-cue-table',
                  title: 'Run-of-Show Milestone & Audio Cue Sheet',
                  variant: 'header_bar_card',
                  blocks: [
                    {
                      type: 'fillable_table',
                      rowCount: 12,
                      columns: [
                        { header: 'Time', widthPct: 14, align: 'center' },
                        {
                          header: 'Event Milestone',
                          widthPct: 26,
                          align: 'left',
                          prefilledValues: [
                            'Load-In & Soundcheck',
                            'Doors Open / Guest Arrival',
                            'Cocktail Hour Set',
                            'Grand Entrance',
                            'Welcome Speech & Toasts',
                            'Dinner Service Ambiance',
                            'First Dance',
                            'Parent Dances',
                            'Cake Cutting / Bouquet',
                            'Open Dancing Peak Set',
                            'Late-Night Encore',
                            'Last Song & Load-Out',
                          ],
                        },
                        { header: 'Cue Track / Audio Feed', widthPct: 34, align: 'left' },
                        { header: 'MC / Lighting Cue', widthPct: 26, align: 'left' },
                      ],
                    },
                  ],
                },
              ],
            },
          ],
        },
        {
          id: 'pw-p3-r3',
          columns: [
            {
              colSpan: 12,
              cards: [
                {
                  id: 'pw-p3-vip-notes',
                  title: 'VIP Name Pronunciations & Cue Alerts',
                  variant: 'tinted_callout',
                  blocks: [
                    {
                      type: 'ruled_notes',
                      fieldName: 'tl_pronunciation_notes',
                      lineCount: 3,
                      mode: 'lined',
                    },
                  ],
                },
              ],
            },
          ],
        },
      ],
    },

    /* --- PAGE 4: DJ SERVICE CONTRACT (BLUE ACCENT PHOTO HEADER) --- */
    {
      id: 'pw-p4-contract',
      title: 'DJ Entertainment Service Contract',
      subtitle: 'Performance Terms, Retainer Schedule & Technical Rider',
      size: 'letter',
      headerStyle: 'photo_hero_split',
      footerStyle: 'motif_divider',
      showHeroPhoto: true,
      themeOverrides: {
        palette: {
          cardHeaderBg: '#122938',
          accent: '#2B8CBE',
          border: '#C4D7E3',
          inputFill: '#F2F7FA',
        },
      },
      rows: [
        {
          id: 'pw-p4-r1',
          columns: [
            {
              colSpan: 12,
              cards: [
                {
                  id: 'pw-p4-summary',
                  title: 'Booking Summary',
                  variant: 'header_bar_card',
                  blocks: [
                    {
                      type: 'field_grid',
                      columns: 2,
                      fields: [
                        { name: 'con_client_name', label: 'Client Full Legal Name', type: 'text' },
                        { name: 'con_event_date', label: 'Event Date & Venue', type: 'text' },
                        { name: 'con_perf_window', label: 'Contracted Performance Hours', type: 'text' },
                        { name: 'con_fee_retainer', label: 'Total Fee & Retainer Deposit', type: 'text' },
                      ],
                    },
                  ],
                },
              ],
            },
          ],
        },
        {
          id: 'pw-p4-r2',
          columns: [
            {
              colSpan: 12,
              cards: [
                {
                  id: 'pw-p4-clauses',
                  variant: 'frameless',
                  blocks: [
                    {
                      type: 'numbered_clauses',
                      introText:
                        'THIS ENTERTAINMENT AGREEMENT is executed BETWEEN PulseWave Entertainment ("Provider") AND the undersigned Client ("Client"). Please check each provision to confirm review:',
                      badgeStyle: 'circle',
                      items: [
                        {
                          number: '1',
                          title: 'Retainer Deposit & Final Balance',
                          body: 'A non-refundable 35% retainer deposit and signed contract are required to lock the event date exclusively. The remaining balance is due no later than fourteen (14) calendar days prior to the event date.',
                          includeCheckbox: true,
                        },
                        {
                          number: '2',
                          title: 'Performance Hours & Overtime',
                          body: 'Provider will arrive at least 90 minutes before guest doors for load-in and soundcheck. Overtime beyond contracted hours is billed at $250 per hour (or portion thereof) subject to venue curfew and mutual approval.',
                          includeCheckbox: true,
                        },
                        {
                          number: '3',
                          title: 'Power Supply, Shelter & Venue Access',
                          body: 'Client shall arrange a minimum 8×6 ft level DJ booth footprint within 25 feet of a dedicated 20-amp electrical circuit. Outdoor setups require complete overhead shade/rain shelter and firm flooring to protect audio electronics.',
                          includeCheckbox: true,
                        },
                        {
                          number: '4',
                          title: 'Equipment Safety & Guest Liability',
                          body: 'Client assumes financial responsibility for any physical or liquid damage caused to Provider’s sound, lighting, or DJ console equipment by event guests or third-party vendors.',
                          includeCheckbox: true,
                        },
                        {
                          number: '5',
                          title: 'Rescheduling, Cancellation & Force Majeure',
                          body: 'Cancellations within 30 days of the event forfeit 100% of contracted fees. Date transfers are accommodated once within 12 months based on availability. In the unlikely event of illness or emergency, Provider guarantees a vetted senior backup DJ at no added cost.',
                          includeCheckbox: true,
                        },
                      ],
                    },
                  ],
                },
              ],
            },
          ],
        },
        {
          id: 'pw-p4-r3',
          columns: [
            {
              colSpan: 12,
              cards: [
                {
                  id: 'pw-p4-sign',
                  variant: 'tinted_callout',
                  blocks: [
                    {
                      type: 'signature_row',
                      signers: [
                        { label: 'Client Signature', includeDate: true },
                        { label: 'PulseWave Entertainment Representative', includeDate: true },
                      ],
                    },
                  ],
                },
              ],
            },
          ],
        },
      ],
    },

    /* --- PAGE 5: DJ GEAR & EVENT SETUP CHECKLIST (DARK MODE, STACKED RIGHT CARDS) --- */
    {
      id: 'pw-p5-gear-checklist',
      title: 'DJ Gear & Event Setup Checklist',
      subtitle: 'Load-Out Manifest, Audio Booth Rig, Lighting & Pre-Show Checks',
      size: 'letter',
      headerStyle: 'dark_emblem_hero',
      footerStyle: 'motif_divider',
      showHeroPhoto: true,
      themeOverrides: PULSEWAVE_DARK_OVERRIDE,
      rows: [
        {
          id: 'pw-p5-r1',
          columns: [
            {
              colSpan: 12,
              cards: [
                {
                  id: 'pw-p5-strip',
                  variant: 'strip_bar',
                  blocks: [
                    {
                      type: 'field_grid',
                      columns: 4,
                      fields: [
                        { name: 'gear_event', label: 'Event / Venue', type: 'text', inlineLabel: true },
                        { name: 'gear_dock', label: 'Load-In Dock', type: 'text', inlineLabel: true },
                        { name: 'gear_crew', label: 'Audio Tech', type: 'text', inlineLabel: true },
                        { name: 'gear_rig_id', label: 'Rig Case #', type: 'text', inlineLabel: true },
                      ],
                    },
                  ],
                },
              ],
            },
          ],
        },
        {
          id: 'pw-p5-r2',
          columns: [
            {
              colSpan: 6,
              cards: [
                {
                  id: 'pw-p5-audio-booth',
                  title: 'Audio Booth & Primary Sound Rig',
                  variant: 'header_bar_card',
                  blocks: [
                    {
                      type: 'checkbox_group',
                      layout: 'vertical',
                      options: [
                        { label: 'Dual Media Players / Controller + Mixer' },
                        { label: 'Primary & Backup Laptops (Offline Crates Synced)' },
                        { label: '2× 12" Powered Mains + Speaker Poles' },
                        { label: '2× 18" Powered Subwoofers + Covers' },
                        { label: 'Wireless Handheld + Lapel Mics (Fresh AA Batteries)' },
                        { label: 'Custom DJ Facade, Scrims & Black Table Drape' },
                        { label: 'XLR, PowerCON, 12-Gauge Extension Cords & Gaff Tape' },
                        { label: 'Furman Power Conditioner & Dedicated 20A Check' },
                        { label: 'Backup USB Drives, Headphones & Direct Aux Cable' },
                        { label: 'Ceremony Battery PA System', hasFillLine: true },
                      ],
                    },
                  ],
                },
              ],
            },
            {
              colSpan: 6,
              cards: [
                {
                  id: 'pw-p5-lighting',
                  title: 'Lighting & Visual FX',
                  variant: 'header_bar_card',
                  blocks: [
                    {
                      type: 'checkbox_group',
                      layout: 'vertical',
                      options: [
                        { label: '12× Wireless Battery Uplights (100% Charged)' },
                        { label: '2× Moving Head Totems + DMX Wireless Dongle' },
                        { label: 'Dance Floor Wash Bar & Pin-Spot Cake Light' },
                        { label: 'Haze / Cold Spark Units (Venue Clearance Verified)' },
                      ],
                    },
                  ],
                },
                {
                  id: 'pw-p5-preshow',
                  title: 'Pre-Show Soundcheck & Checks',
                  variant: 'tinted_callout',
                  blocks: [
                    {
                      type: 'matrix_checklist',
                      columns: ['Ready', 'N/A'],
                      items: [
                        'Main PA & subwoofer gain staging balanced with zero clipping',
                        'Wireless handheld & lapel RF frequency scan + room walk test',
                        'Ceremony & cocktail audio feeds verified independently',
                        'Reception cue timeline & VIP pronunciations synced with planner',
                      ],
                    },
                  ],
                },
              ],
            },
          ],
        },
        {
          id: 'pw-p5-r3',
          columns: [
            {
              colSpan: 12,
              cards: [
                {
                  id: 'pw-p5-signoff',
                  variant: 'frameless',
                  blocks: [
                    {
                      type: 'signature_row',
                      signers: [
                        { label: 'Lead Audio Tech Load-Out Sign-Off', includeDate: true },
                        { label: 'Event DJ / MC Soundcheck Approval', includeDate: true },
                      ],
                    },
                  ],
                },
              ],
            },
          ],
        },
      ],
    },
  ],
};

export const SEED_FORM_PACKS: FormPack[] = [
  lumiereMedspaPack,
  apexPhotographyPack,
  northstarAgencyPack,
  pulseWaveDjPack,
];
