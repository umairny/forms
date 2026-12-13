import type { BrandKit } from '../types/kit';

export const lashBrowSeed: BrandKit = {
  brand: {
    studioName: 'Maison Velour Lash & Brow',
    tagline: 'Quiet Luxury Lash Artistry & Architectural Brow Design',
    palette: {
      background: '#F8F5F0',
      cardBg: '#EFEAE2',
      text: '#2B2420',
      muted: '#7A6F68',
      accent: '#2B2420',
    },
    headingFont: 'Cormorant Garamond',
    bodyFont: 'DM Sans',
  },
  documents: [
    /* ---------------------------------------------------------------------- */
    /*  Document 1: Intake, Consent, Photo Release & Stylist Notes (4 Pages)  */
    /* ---------------------------------------------------------------------- */
    {
      id: 'doc-intake-consent-suite',
      title: 'Client Intake, Consent & Consultation Suite',
      docType: 'intake',
      size: 'letter',
      pages: [
        {
          id: 'intake-p1-consultation',
          pageLabel: 'Page 1 — Client Intake & Consultation Form',
          blocks: [
            {
              type: 'header',
              eyebrow: 'Maison Velour · Client Dossier',
              title: 'Client Intake & Consultation Form',
              subtitle:
                'Please complete every section thoughtfully prior to your appointment so your artist can tailor a safe, bespoke lash or brow treatment.',
            },
            {
              type: 'field_row',
              columns: [
                { label: 'Full Legal Name', fieldName: 'client_full_name', type: 'text' },
                { label: 'Date of Birth', fieldName: 'client_dob', type: 'date' },
              ],
            },
            {
              type: 'field_row',
              columns: [
                { label: 'Mobile Phone', fieldName: 'client_phone', type: 'phone' },
                { label: 'Email Address', fieldName: 'client_email', type: 'email' },
              ],
            },
            {
              type: 'field_row',
              columns: [
                { label: 'Street Address & City', fieldName: 'client_address', type: 'text' },
                { label: 'Emergency Contact & Phone', fieldName: 'emergency_contact', type: 'text' },
              ],
            },
            {
              type: 'field_row',
              columns: [
                { label: 'How Did You Hear About Us?', fieldName: 'referral_source', type: 'text' },
                { label: 'Preferred Artist (Optional)', fieldName: 'preferred_artist', type: 'text' },
              ],
            },
            {
              type: 'yes_no_checklist',
              sectionTitle: 'Eye, Skin & Medical Contraindications',
              items: [
                {
                  id: 'contact_lenses',
                  question: 'Do you currently wear contact lenses? (Must be removed before lash services.)',
                },
                {
                  id: 'eye_allergies',
                  question: 'Do you have known allergies to cyanoacrylate adhesive, latex, acrylics, or hair dye?',
                },
                {
                  id: 'recent_eye_surgery',
                  question: 'Have you undergone LASIK, blepharoplasty, or any eye procedure within the past 6 months?',
                },
                {
                  id: 'eye_conditions',
                  question: 'Do you experience chronic dry eyes, blepharitis, styes, ocular rosacea, or conjunctivitis?',
                },
                {
                  id: 'active_retinoids',
                  question: 'Are you using prescription retinoids (tretinoin), Accutane, AHA/BHA peels, or hydroquinone near the brow area?',
                },
                {
                  id: 'hormonal_status',
                  question: 'Are you currently pregnant, nursing, or experiencing thyroid-related hair changes?',
                },
                {
                  id: 'previous_reaction',
                  question: 'Have you ever experienced swelling, redness, or irritation after a lash extension, lift, tint, or brow lamination service?',
                },
                {
                  id: 'lying_flat',
                  question: 'Do you experience claustrophobia, seasonal sinus congestion, or discomfort lying flat for 60–120 minutes?',
                },
              ],
            },
            {
              type: 'checkbox_choice',
              prompt: 'Desired Aesthetic & Finish (Select all that resonate)',
              options: [
                'Effortless Classic (1:1 refined mascara effect)',
                'Wispy Hybrid (soft texture & subtle fullness)',
                'Editorial Soft Volume (feathery dimensional density)',
                'Keratin Lash Lift & Custom Tint (natural curl)',
                'Architectural Brow Lamination & Sculpt',
              ],
            },
          ],
        },
        {
          id: 'intake-p2-consent-waiver',
          pageLabel: 'Page 2 — Lash & Brow Treatment Consent & Waiver',
          blocks: [
            {
              type: 'header',
              eyebrow: 'Maison Velour · Informed Consent',
              title: 'Lash & Brow Treatment Consent & Waiver',
              subtitle:
                'Please review each disclosure carefully before signing. Your signature confirms full understanding of the procedure, aftercare, and studio policies.',
            },
            {
              type: 'clause_list',
              sectionTitle: 'Informed Consent, Risks & Studio Policies',
              clauses: [
                'Nature of Treatment: I understand that semi-permanent eyelash extensions, keratin lash lifts, brow laminations, custom tinting, and botanical waxing involve professional cosmetic products, adhesives, and lifting/setting solutions applied close to the eyes and delicate periorbital skin.',
                'Potential Risks & Sensitivities: Even when performed with the highest hygiene standards, treatments carry potential risks including temporary redness, mild irritation, watering eyes, allergic contact dermatitis, or sensitivity to cyanoacrylate fumes or tinting agents. I acknowledge that a 48-hour patch test is available upon request prior to service.',
                'Health Disclosure Accuracy: I confirm that all medical, dermatological, and ocular information provided on my Client Intake Form is accurate and complete. I agree to notify my artist immediately if I experience any stinging, burning, or discomfort during the appointment.',
                'Retention & Natural Shedding: Individual lash retention and brow longevity depend on natural growth cycles, skin oiliness, skincare ingredients, sleeping habits, and adherence to aftercare. Results vary per client and cannot be guaranteed beyond normal biological shedding.',
                'Cancellation, Tardiness & Refund Policy: Appointments require a minimum of 24 hours notice to reschedule or cancel without fee. Arrivals more than 15 minutes late may result in a shortened service or rescheduling. Due to the bespoke labor and sanitary materials involved, completed services are non-refundable; complimentary adjustments are evaluated within 72 hours of service.',
                'Release of Liability: I voluntarily elect to receive lash and/or brow services at Maison Velour Lash & Brow and release the studio, its owners, and licensed artists from liability for any unforeseen allergic reaction, irritation, or outcome arising from undisclosed conditions or failure to follow aftercare instructions.',
              ],
            },
            {
              type: 'yes_no_checklist',
              sectionTitle: 'Pre-Service Safety Confirmations',
              items: [
                {
                  id: 'clean_lashes',
                  question: 'I have arrived with clean, makeup-free, oil-free lashes and brows.',
                },
                {
                  id: 'patch_test_offered',
                  question: 'I understand a patch test is available and choose to proceed with today’s treatment.',
                },
                {
                  id: 'aftercare_received',
                  question: 'I agree to follow all 24-hour and ongoing aftercare instructions provided by my artist.',
                },
              ],
            },
            {
              type: 'signature_block',
              fields: ['client_signature', 'date', 'guardian_signature'],
            },
          ],
        },
        {
          id: 'intake-p3-photo-release',
          pageLabel: 'Page 3 — Photo & Social Media Release',
          blocks: [
            {
              type: 'header',
              eyebrow: 'Maison Velour · Editorial Archive',
              title: 'Photo & Social Media Release',
              subtitle:
                'Before-and-after imagery helps us maintain your personalized treatment archive and showcase our studio craftsmanship.',
            },
            {
              type: 'clause_list',
              sectionTitle: 'Image Capture & Usage Terms',
              clauses: [
                'Client Record Documentation: I authorize Maison Velour Lash & Brow to capture clinical before-and-after photographs of my eye and brow area for my confidential treatment file, lash mapping history, and quality assurance.',
                'Editorial & Promotional Usage: Depending on my preference selected below, I grant permission for Maison Velour Lash & Brow to feature select photographs or short video clips across Instagram, TikTok, Pinterest, the studio website, print lookbooks, and artist education materials.',
                'Privacy & Attribution: My full name and personal contact details will never be published alongside imagery. I may optionally share my social handle if I wish to be credited.',
                'Revocation Right: I understand that this release is voluntary, provides no monetary compensation, and may be revoked for future publications at any time by submitting a written request to the studio.',
              ],
            },
            {
              type: 'checkbox_choice',
              prompt: 'Select Your Media & Portfolio Preference',
              options: [
                'Full editorial permission — eye/brow close-ups and portrait angles permitted',
                'Close-up crop only — eye and brow detail permitted, no full-face portraits',
                'Private client chart only — do not share on social media or marketing channels',
              ],
            },
            {
              type: 'field_row',
              columns: [
                { label: 'Client Full Name', fieldName: 'media_client_name', type: 'text' },
                { label: 'Instagram / TikTok Handle (Optional)', fieldName: 'media_social_handle', type: 'text' },
              ],
            },
            {
              type: 'signature_block',
              fields: ['client_signature', 'date'],
            },
          ],
        },
        {
          id: 'intake-p4-stylist-notes',
          pageLabel: 'Page 4 — Stylist Mapping & Treatment Notes',
          blocks: [
            {
              type: 'header',
              eyebrow: 'Studio Internal Record · Artist Use Only',
              title: 'Stylist Mapping & Treatment Notes',
              subtitle:
                'Document lash architecture, adhesive environment, brow formulas, and client retention observations for seamless future visits.',
            },
            {
              type: 'field_row',
              columns: [
                { label: 'Client Name', fieldName: 'notes_client_name', type: 'text' },
                { label: 'Appointment Date', fieldName: 'notes_appointment_date', type: 'date' },
              ],
            },
            {
              type: 'field_row',
              columns: [
                { label: 'Lead Artist', fieldName: 'notes_artist_name', type: 'text' },
                { label: 'Treatment Performed', fieldName: 'notes_service_performed', type: 'text' },
              ],
            },
            {
              type: 'checkbox_choice',
              prompt: 'Lash Mapping Architecture',
              options: [
                'Natural Sweep',
                'Open Eye / Doll',
                'Elongated Cat Eye',
                'Squirrel / Lifted Arch',
                'Custom Textured Wispy',
              ],
            },
            {
              type: 'field_row',
              columns: [
                { label: 'Curl & Diameter (e.g. CC / 0.05)', fieldName: 'notes_curl_diameter', type: 'text' },
                { label: 'Length Map (Inner / Mid / Outer)', fieldName: 'notes_length_map', type: 'text' },
              ],
            },
            {
              type: 'field_row',
              columns: [
                { label: 'Adhesive Brand / Humidity % / Temp', fieldName: 'notes_adhesive_env', type: 'text' },
                { label: 'Natural Lash Density & Direction', fieldName: 'notes_lash_health', type: 'text' },
              ],
            },
            {
              type: 'field_row',
              columns: [
                { label: 'Brow Lamination Timing (Step 1 / Step 2)', fieldName: 'notes_brow_timing', type: 'text' },
                { label: 'Custom Tint / Hybrid Stain Ratio', fieldName: 'notes_tint_formula', type: 'text' },
              ],
            },
            {
              type: 'field_row',
              columns: [
                { label: 'Retention Check & Adjustments for Next Visit', fieldName: 'notes_retention_obs', type: 'text' },
                { label: 'Recommended Rebook Date', fieldName: 'notes_rebook_date', type: 'date' },
              ],
            },
            {
              type: 'info_card',
              headline: 'Artist Quality Control Checklist',
              bullets: [
                'Verify isolation on every natural lash and confirm zero stickies prior to misting or curing.',
                'Log fresh adhesive drop lot number and studio hygrometer reading for retention benchmarking.',
                'Capture consistent natural-light macro photography before and after treatment per client media preference.',
              ],
            },
          ],
        },
      ],
    },

    /* ---------------------------------------------------------------------- */
    /*  Document 2: Care & Rebook Studio Cards (4x6 in, 3 Pages)              */
    /* ---------------------------------------------------------------------- */
    {
      id: 'doc-studio-care-cards',
      title: 'Pre-Care, Aftercare & Rebook QR Cards',
      docType: 'cards',
      size: 'card_4x6',
      pages: [
        {
          id: 'cards-p1-pre-prep',
          pageLabel: 'Card 1 — Pre-Appointment Prep',
          blocks: [
            {
              type: 'header',
              eyebrow: 'Maison Velour · Ritual Preparation',
              title: 'Pre-Appointment Prep',
              subtitle: 'Arrive relaxed and ready for optimal lash retention and brow longevity.',
            },
            {
              type: 'info_card',
              headline: 'Before Your Studio Visit',
              bullets: [
                'Arrive with completely clean, bare lashes and brows — free of mascara, eyeliner, concealer, or facial oils.',
                'Avoid waterproof eye makeup and mechanical lash curlers for 48 hours prior to your appointment.',
                'Remove contact lenses before your service and bring your lens case and glasses for afterwards.',
                'Pause prescription retinoids, glycolic acids, and exfoliating scrubs around the brow bone for 72 hours.',
                'Skip espresso or heavy caffeine 3 hours before arrival to keep your eyelids calm and still during lashing.',
              ],
            },
          ],
        },
        {
          id: 'cards-p2-aftercare',
          pageLabel: 'Card 2 — Lash & Brow Aftercare',
          blocks: [
            {
              type: 'header',
              eyebrow: 'Maison Velour · Daily Care Ritual',
              title: 'Lash & Brow Aftercare',
              subtitle: 'Protect your investment and keep your lashes & brows looking freshly sculpted.',
            },
            {
              type: 'info_card',
              headline: 'First 24 Hours & Daily Maintenance',
              bullets: [
                'Keep lashes and laminated brows completely dry for the first 24 hours — avoid steam rooms, hot yoga, and direct shower spray.',
                'Cleanse your lash line daily with an oil-free foaming lash shampoo and soft cleansing brush to maintain follicle health.',
                'Gently brush lashes and brows upward each morning with a clean dry spoolie.',
                'Avoid oil-based cleansers, waterproof mascara, cotton pads, and rubbing or tugging at your eyes.',
                'Sleep on your back or use a contoured silk sleep mask, and reserve maintenance infills every 2–3 weeks.',
              ],
            },
          ],
        },
        {
          id: 'cards-p3-review-rebook',
          pageLabel: 'Card 3 — Review & Rebook QR Card',
          blocks: [
            {
              type: 'header',
              eyebrow: 'Maison Velour · Thank You',
              title: 'Loved Your Visit?',
              subtitle: 'Your kind words and referrals mean the world to our boutique studio.',
            },
            {
              type: 'info_card',
              headline: 'Scan to Review or Reserve Next Visit',
              bullets: [
                'Scan the QR code below to leave a 30-second Google review for your artist.',
                'Share your fresh set on Instagram and tag @maisonvelourstudio to be featured.',
                'Pre-book your 2–3 week infill or 6-week brow lamination to secure prime evening and weekend times.',
                'Gift a friend $15 off their first full set — and receive $15 credit once they visit.',
              ],
              showQrPlaceholder: true,
            },
          ],
        },
      ],
    },

    /* ---------------------------------------------------------------------- */
    /*  Document 3: Service Menu & Price List (US Letter, 2 Pages)            */
    /* ---------------------------------------------------------------------- */
    {
      id: 'doc-service-menu',
      title: 'Service Menu & Price List',
      docType: 'menu',
      size: 'letter',
      pages: [
        {
          id: 'menu-p1-lashes',
          pageLabel: 'Page 1 — Lash Extensions & Lash Lift',
          blocks: [
            {
              type: 'header',
              eyebrow: 'Maison Velour · Treatment Menu',
              title: 'Lash Artistry & Lifts',
              subtitle:
                'Every lash service begins with a tailored eye-shape consultation, botanical lash bath, and bespoke mapping.',
            },
            {
              type: 'menu_section',
              category: 'Lash Extensions',
              items: [
                {
                  name: 'Signature Classic Full Set',
                  price: '$185',
                  note: '120 min · One ultra-fine cashmere extension per natural lash for a timeless, effortless finish.',
                },
                {
                  name: 'Classic 2-Week Infill',
                  price: '$80',
                  note: '60 min · Maintenance refresh with at least 40% retention remaining.',
                },
                {
                  name: 'Classic 3-Week Infill',
                  price: '$95',
                  note: '75 min · Extended maintenance refresh for 15–21 days post-visit.',
                },
                {
                  name: 'Textured Wispy Hybrid Full Set',
                  price: '$215',
                  note: '135 min · Custom blend of individual classic lashes and handmade soft volume fans.',
                },
                {
                  name: 'Hybrid 2-Week Infill',
                  price: '$92',
                  note: '60 min · Balances wispy spikes and dimensional fullness.',
                },
                {
                  name: 'Editorial Soft Volume Full Set',
                  price: '$245',
                  note: '150 min · Featherlight 3D–5D handmade fans designed for plush, seamless density.',
                },
                {
                  name: 'Soft Volume 2-Week Infill',
                  price: '$105',
                  note: '75 min · Full cleanse, outgrown removal, and balanced fan replenishment.',
                },
                {
                  name: 'Gentle Cream Lash Removal',
                  price: '$40',
                  note: '30 min · Conditioning cream dissolve followed by a soothing peptide lash bath.',
                },
              ],
            },
            {
              type: 'menu_section',
              category: 'Lash Lift & Tint',
              items: [
                {
                  name: 'Keratin Lash Lift',
                  price: '$110',
                  note: '45 min · Elevates and curls natural lashes from the root for 6–8 weeks.',
                },
                {
                  name: 'Keratin Lash Lift + Custom Tint',
                  price: '$130',
                  note: '60 min · Our signature root lift paired with blue-black or espresso glossy tint and keratin infusion.',
                },
                {
                  name: 'Botanical Lash Tint Only',
                  price: '$35',
                  note: '20 min · Deepens pale lash tips for a soft, mascara-free definition.',
                },
              ],
            },
          ],
        },
        {
          id: 'menu-p2-brows-addons',
          pageLabel: 'Page 2 — Brow Studio & Bespoke Add-Ons',
          blocks: [
            {
              type: 'header',
              eyebrow: 'Maison Velour · Treatment Menu',
              title: 'Brow Studio & Add-Ons',
              subtitle:
                'Architectural brow mapping tailored to your bone structure, finished with calming botanicals.',
            },
            {
              type: 'menu_section',
              category: 'Brow Studio',
              items: [
                {
                  name: 'Signature Brow Sculpt & Wax',
                  price: '$45',
                  note: '30 min · Precision golden-ratio mapping, sensitive hard wax, tweezing, and trim.',
                },
                {
                  name: 'Brow Sculpt + Hybrid Stain',
                  price: '$75',
                  note: '45 min · Custom-blended skin and hair stain lasting up to 10 days on skin and 6 weeks on brow hair.',
                },
                {
                  name: 'Architectural Brow Lamination',
                  price: '$105',
                  note: '45 min · Smooths and redirects brow hairs into a brushed-up, fuller silhouette with nourishing keratin.',
                },
                {
                  name: 'The Complete Brow Ritual',
                  price: '$145',
                  note: '60 min · Full brow lamination, precision sculpt & wax, custom hybrid stain, and soothing jelly mask.',
                },
                {
                  name: 'Lash Lift + Complete Brow Ritual Duo',
                  price: '$255',
                  note: '105 min · Our signature low-maintenance luxury pairing (save $20).',
                },
              ],
            },
            {
              type: 'menu_section',
              category: 'Bespoke Add-Ons',
              items: [
                {
                  name: 'Hydro-Jelly Under-Eye Treatment',
                  price: '$20',
                  note: 'Cooling electrolyte and rosewater gel mask applied during your lash service.',
                },
                {
                  name: 'Peptide Lash & Brow Conditioning Mask',
                  price: '$25',
                  note: 'Deep-repair amino acid serum ideal after lifts, laminations, or removals.',
                },
                {
                  name: 'Upper Lip or Chin Botanical Wax',
                  price: '$18',
                  note: 'Gentle azulene hard wax formulated for sensitive skin.',
                },
                {
                  name: 'Foreign Infill Assessment & Deep Cleanse',
                  price: '$25',
                  note: 'Added to first-time infill bookings with existing extensions from another studio.',
                },
              ],
            },
            {
              type: 'info_card',
              headline: 'Studio Reservation Etiquette',
              bullets: [
                'A card on file is required to secure all studio reservations; cancellations within 24 hours incur a 50% fee.',
                'Infill pricing requires at least 40% remaining extensions and booking within 21 days of your prior visit.',
                'Complimentary quiet appointments are always welcome — simply mention your preference upon booking.',
              ],
            },
          ],
        },
      ],
    },

    /* ---------------------------------------------------------------------- */
    /*  Document 4: Etsy PDF Delivery Sheet (US Letter, 1 Page)               */
    /* ---------------------------------------------------------------------- */
    {
      id: 'doc-etsy-delivery-sheet',
      title: 'Etsy PDF Delivery & Quick-Start Sheet',
      docType: 'delivery_sheet',
      size: 'letter',
      pages: [
        {
          id: 'delivery-p1-access',
          pageLabel: 'Page 1 — Template Access & Licensing Guide',
          blocks: [
            {
              type: 'header',
              eyebrow: 'Maison Velour · Digital Studio Kit',
              title: 'Thank You For Your Order',
              subtitle:
                'Welcome to your Quiet Luxury Neutral Lash & Brow Studio Kit. Use the direct links below to customize, brand, and export your fillable PDFs and print-ready cards.',
            },
            {
              type: 'info_card',
              headline: 'Quick-Start Instructions',
              bullets: [
                'Select any template link below to open your ready-to-edit document suite in StudioKit Builder.',
                'Replace the studio name, palette hex codes, pricing, and social handles in seconds — changes propagate across every page automatically.',
                'Export interactive Fillable PDFs (AcroForms) for client tablets, iPads, and email intake, or standalone print-ready HTML/PDF files for luxury studio printing.',
                'For 4×6 in studio cards, we recommend 16pt–18pt uncoated cotton or matte eggshell cardstock for a refined tactile finish.',
              ],
            },
            {
              type: 'button_links',
              buttons: [
                {
                  label: 'Open Client Intake, Consent & Consultation Suite (US Letter · 4 Pages)',
                  url: 'https://studiokit.example.com/kits/quiet-luxury-lash-brow/intake-suite',
                },
                {
                  label: 'Open Pre-Care, Aftercare & Review QR Cards (4×6 in · 3 Cards)',
                  url: 'https://studiokit.example.com/kits/quiet-luxury-lash-brow/care-cards',
                },
                {
                  label: 'Open Service Menu & Price List (US Letter · 2 Pages)',
                  url: 'https://studiokit.example.com/kits/quiet-luxury-lash-brow/service-menu',
                },
                {
                  label: 'Open Complete Brand Kit Bundle & Printing Specifications',
                  url: 'https://studiokit.example.com/kits/quiet-luxury-lash-brow/complete-bundle',
                },
              ],
            },
            {
              type: 'info_card',
              headline: 'Commercial Studio License & Support',
              bullets: [
                'This digital purchase grants a single-studio commercial license for unlimited client intake, digital tablet use, and physical printing within your own beauty business.',
                'Reselling, sharing, redistributing, or claiming these templates as your own digital product is strictly prohibited.',
                'Need assistance adjusting your studio fonts, palette, or print bleed? Message us anytime through your Etsy order page and we will respond within one business day.',
              ],
            },
          ],
        },
      ],
    },
  ],
};

export const lashBrowSeoSeed = {
  niche: 'Lash & Brow Studio',
  aestheticStyle: 'Quiet Luxury Neutral',
  title:
    'Lash & Brow Studio Intake Forms Bundle | Fillable PDF Consent Waiver, Care Cards, Service Menu | Quiet Luxury Neutral Salon Template',
  tags: [
    'lash intake form',
    'brow consent waiver',
    'lash aftercare card',
    'salon service menu',
    'fillable pdf forms',
    'lash tech bundle',
    'brow lamination kit',
    'esthetician forms',
    'beauty studio kit',
    'lash mapping notes',
    'luxury salon brand',
    'client waiver pdf',
    'lash studio decor',
  ],
  description: `ELEVATE YOUR LASH & BROW STUDIO CLIENT EXPERIENCE

Create an effortless, boutique first impression with this cohesive Quiet Luxury Neutral Lash & Brow Studio Kit. Thoughtfully structured for solo lash artists, brow specialists, and luxury beauty studios, every document is ready to customize and export as both an interactive Fillable PDF (AcroForm) for client iPads/tablets and print-ready HTML/PDF stationery.

WHAT'S INCLUDED (4 DOCUMENTS · 10 PAGES)
• Client Intake & Consultation Form (US Letter) — Contact info, comprehensive ocular/skin contraindications Yes/No screening checklist, and desired finish selector.
• Lash & Brow Treatment Consent & Waiver (US Letter) — Informed consent disclosures, retention expectations, 24-hour cancellation terms, and signature block (including minor/guardian line).
• Photo & Social Media Release (US Letter) — Clear portfolio permissions with granular client privacy choices.
• Stylist Mapping & Treatment Notes (US Letter) — Internal chart for curl, diameter, length map, adhesive humidity/temp, and brow lamination timing.
• 3 Boutique Studio Cards (4 × 6 in) — Pre-Appointment Prep Card, Lash & Brow Aftercare Card, and Review & Rebook QR Card.
• 2-Page Service Menu & Price List (US Letter) — Lash Extensions, Lash Lift & Tint, Brow Studio, Bespoke Add-Ons, and studio reservation etiquette.
• Etsy PDF Delivery & Quick-Start Sheet (US Letter) — Ready-to-share digital delivery sheet with clickable template access links.

HOW IT WORKS
1. Instant download — open your StudioKit Delivery Sheet immediately after purchase.
2. Customize your studio name, warm neutral palette, typography, and service pricing in minutes.
3. Export Fillable PDFs for paperless tablet intake or print-ready files for 16pt–18pt cotton cardstock.`,
  legalDisclaimer: `DIGITAL LICENSE & LEGAL DISCLAIMER

• Instant Digital Download: No physical items will be shipped. Due to the digital nature of downloadable templates, all sales are final and non-refundable.
• Commercial Studio License: Purchase grants a single-business license for unlimited client use, digital tablet intake, and physical printing within your own beauty practice. Reselling, redistributing, sharing, or repackaging these files as your own digital product is strictly prohibited.
• Legal Notice: The consent, waiver, and release language provided in this kit is offered strictly as an editable studio template for general informational purposes and does not constitute formal legal or medical advice. Studio owners are responsible for reviewing and adapting all forms with a qualified attorney and local licensing board to ensure compliance with regional regulations.`,
};

