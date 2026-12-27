// Plain-English facts for each trade, used by app/trades/[slug]/page.tsx.
// Keep claims general and widely true. No em dashes.

export type TradeInfo = {
  does: string;      // one sentence on what the trade does
  jobs: string[];    // typical work
  checks: string[];  // qualifications, accreditations and licences worth asking for
  ask: string;       // the one question a buyer should ask before appointing
  insurance?: string[]; // optional short paragraphs on the cover clients usually expect (general guidance only)
};

export const TRADE_INFO: Record<string, TradeInfo> = {
  landscaper: {
    does: 'Landscapers build and change outdoor spaces, from planting and turfing to paving, fencing and drainage.',
    jobs: ['Soft landscaping and planting schemes', 'Turfing, seeding and topsoil', 'Paving, edging and small hard works', 'Fencing and boundary work'],
    checks: ['BALI membership or a similar trade body', 'Public liability and employers liability insurance', 'CSCS or LISS cards for site work', 'CHAS, SMAS or SafeContractor for commercial jobs', 'Constructionline for contractor supply chains'],
    ask: 'Can you show me two similar jobs finished in the last year, and the referee for each?',
    insurance: ['Landscape contractors and subcontractors are usually asked for public liability insurance, which covers injury or damage to other people or their property while you work. If you employ staff, employers liability is normally needed as well, and main contractors often ask for both before you start on site.','Ask to see the certificate and check the limit of cover and the dates. A broker can confirm the policy suits the work you do. This is general guidance, not insurance advice.'],
  },
  'landscape-architect': {
    does: 'Landscape architects design outdoor spaces and produce the drawings, planting plans and specifications that contractors build from.',
    jobs: ['Planning application landscape drawings', 'Planting and hard landscape design', 'Tender packages and specifications', 'Site inspections during construction'],
    checks: ['Chartered membership of the Landscape Institute (CMLI)', 'Professional indemnity insurance', 'Public liability insurance', 'Examples of built schemes of a similar scale'],
    ask: 'Are you a chartered member of the Landscape Institute, and what level of professional indemnity cover do you hold?',
    insurance: ['Landscape architects give design advice that clients and contractors build from, so most appointments ask for professional indemnity insurance. It covers a claim that your advice, drawings or specification caused a loss. Public liability does not cover that, and it is usually asked for as well, for injury or damage caused on a site visit.', 'Clients often ask to see the certificate, the limit of cover and how long the cover continues after the work ends. Ask a broker to confirm the policy matches the type of work you do. This is general guidance, not insurance advice.'],
  },
  'landscape-designer': {
    does: 'Garden and landscape designers create garden designs and planting plans, mostly for homes and small commercial sites.',
    jobs: ['Garden design and layout plans', 'Planting plans', 'Design and build projects', 'Project management of the build'],
    checks: ['Society of Garden Designers membership or a recognised design qualification', 'Professional indemnity insurance', 'Public liability insurance', 'A portfolio of built gardens'],
    ask: 'Do you charge a fixed design fee, and does it include a planting plan and site visits during the build?',
    insurance: ['Garden designers who produce plans, planting schemes or specifications are giving advice that others rely on, so clients often ask for professional indemnity insurance. It covers a claim that a design or specification caused a loss. Public liability does not cover that, and is usually asked for as well, particularly if you visit sites or manage the build.', 'Ask to see the certificate and check the limit of cover and the dates. A broker can confirm the policy suits the work you do. This is general guidance, not insurance advice.'],
  },
  arborist: {
    does: 'Arborists and tree surgeons climb, prune, fell and care for trees, and advise on tree health and safety.',
    jobs: ['Crown reduction and pruning', 'Felling and sectional dismantling', 'Stump grinding', 'Tree health checks and hazard work'],
    checks: ['NPTC or Lantra certificates for chainsaw and climbing', 'Arboricultural Association approved contractor status', 'Public liability cover that explicitly includes tree work', 'Knowledge of Tree Preservation Orders and conservation area rules'],
    ask: 'Will you check for a Tree Preservation Order or conservation area before work starts, and can I see your chainsaw and climbing certificates?',
  },
  groundworks: {
    does: 'Groundworkers prepare and shape the ground for building and landscaping, including excavation, drainage, foundations and bases.',
    jobs: ['Excavation and levelling', 'Foundations and concrete bases', 'Drainage and service trenches', 'Roads, drives and hardstanding'],
    checks: ['CHAS, SMAS or SafeContractor', 'CPCS or NPORS cards for plant operators', 'CSCS cards for the team', 'Public liability and employers liability insurance', 'Constructionline for contractor work'],
    ask: 'Who will operate the plant, and can I see their cards and your risk assessments for the job?',
  },
  'grounds-maintenance': {
    does: 'Grounds maintenance companies look after outdoor spaces on a regular contract, such as grass cutting, hedges, shrubs and litter picking.',
    jobs: ['Grass cutting and edging', 'Hedge and shrub maintenance', 'Seasonal planting and leaf clearance', 'Litter and hard surface cleaning'],
    checks: ['Public liability and employers liability insurance', 'PA1 and PA6 certificates if they spray weedkiller', 'Safe working method statements', 'CHAS or SMAS for commercial clients'],
    ask: 'What is included in the visit schedule, and what happens if a visit is missed?',
  },
  'hard-landscaping': {
    does: 'Hard landscaping and paving contractors lay patios, paths, driveways, steps and retaining features.',
    jobs: ['Patios and paths', 'Driveways and parking areas', 'Steps and retaining walls', 'Edging and kerbing'],
    checks: ['BALI membership or similar', 'Public liability insurance', 'Knowledge of permeable paving rules for front gardens', 'References for similar paved areas'],
    ask: 'What base and drainage will you build under the paving, and is the surface permeable?',
  },
  fencing: {
    does: 'Fencing contractors supply and install boundary fences, gates and security fencing, from garden panels to commercial perimeters.',
    jobs: ['Domestic fence panels and posts', 'Gates and access control', 'Security and perimeter fencing', 'Acoustic and hoarding fences'],
    checks: ['Public liability and employers liability insurance', 'CHAS or SMAS for commercial work', 'Experience with the type of fence specified', 'Awareness of height rules and boundary ownership'],
    ask: 'Who agrees the boundary line, and is the price for panels and posts supplied and fitted?',
  },
  'garden-buildings': {
    does: 'Garden building specialists supply and build sheds, garden rooms, summerhouses and outbuildings.',
    jobs: ['Garden rooms and offices', 'Summerhouses and sheds', 'Log cabins', 'Bases and electrics for the building'],
    checks: ['Public liability insurance', 'Qualified electrician for any power supply', 'Understanding of permitted development and building regulations', 'Guarantees on the structure'],
    ask: 'Does the price include the base, delivery and any electrics, and do I need planning permission or building regulations approval?',
  },
  irrigation: {
    does: 'Irrigation specialists design, install and service watering systems for gardens, sports pitches and commercial landscapes.',
    jobs: ['Automatic watering systems', 'Pump and tank installation', 'Sports pitch and green irrigation', 'Servicing and winterising'],
    checks: ['Public liability insurance', 'Water regulations knowledge for connections to mains water', 'Manufacturer training or approved installer status', 'Service records for existing systems'],
    ask: 'How will the system be connected to the water supply, and what servicing does it need each year?',
  },
  'play-sports': {
    does: 'Play and sports surfacing contractors install safety surfacing, play equipment bases and sports surfaces.',
    jobs: ['Wet pour and rubber safety surfacing', 'Artificial sports pitches', 'Playground installation', 'Surface repairs and maintenance'],
    checks: ['Public liability and employers liability insurance', 'RPII inspector or manufacturer certification for play equipment', 'Test certificates showing the surface meets impact standards', 'CHAS or SMAS for school and council work'],
    ask: 'Can you provide the impact test certificate for the surface, and who will inspect the finished play area?',
  },
  gritting: {
    does: 'Gritting and winter maintenance contractors keep car parks, roads and paths safe in frost and snow.',
    jobs: ['Gritting and salting', 'Snow clearance', 'Weather monitoring and call-outs', 'Seasonal winter maintenance contracts'],
    checks: ['Public liability and employers liability insurance', 'Records kept for every treatment', 'Suitable vehicles and spreaders', 'CHAS or SMAS for commercial sites'],
    ask: 'How do you decide when to treat, and will I get a log of every visit?',
  },
  nursery: {
    does: 'Nurseries and plant suppliers grow and sell trees, shrubs, perennials and bulbs to the trade and public.',
    jobs: ['Container and bare root plants', 'Specimen and semi-mature trees', 'Hedging and woodland packs', 'Bulk supply for planting schemes'],
    checks: ['Plant health registration where required', 'Plant passports for movement of plants', 'Quality grading to BS 3936', 'Guarantee and replacement terms'],
    ask: 'Are the plants grown in the UK, and what is your replacement policy if they fail in the first year?',
  },
  supplier: {
    does: 'Materials suppliers sell and deliver aggregates, topsoil, paving, timber and other landscaping materials.',
    jobs: ['Bulk aggregates and sand', 'Topsoil and compost', 'Paving, stone and walling', 'Timber and fencing materials'],
    checks: ['Test certificates for soils (BS 3882) and aggregates', 'Waste carrier registration if they remove spoil', 'Public liability insurance', 'Delivery times and minimum order terms'],
    ask: 'Can you supply a test certificate for the material, and what is the lead time for delivery?',
  },
  'plant-hire': {
    does: 'Plant and machinery hire companies rent out diggers, dumpers, rollers and small tools, with or without an operator.',
    jobs: ['Excavator and dumper hire', 'Operated hire', 'Compaction and small plant', 'Delivery and collection'],
    checks: ['Machines serviced and in date for thorough examination (LOLER and PUWER)', 'CPCS or NPORS operators for operated hire', 'Hire terms that cover damage and insurance', 'Public liability insurance'],
    ask: 'Are the machines inspected and certified, and who is responsible for damage while on hire?',
  },
  training: {
    does: 'Training providers run courses and tickets for people working in landscaping, groundworks and tree work.',
    jobs: ['Chainsaw and tree work tickets', 'Pesticide spraying certificates', 'Plant and machinery tickets', 'Health and safety and first aid'],
    checks: ['Approved by Lantra, NPTC, CPCS or the relevant awarding body', 'Instructors holding current qualifications', 'Certificates issued through a recognised scheme', 'Public liability insurance'],
    ask: 'Which awarding body issues the certificate, and is it accepted by contractors and insurers?',
  },
  gardener: {
    does: 'Gardeners and garden maintenance services look after existing gardens through regular visits and seasonal jobs.',
    jobs: ['Lawn mowing and edging', 'Pruning and weeding', 'Seasonal planting and tidy-ups', 'Hedge cutting'],
    checks: ['Public liability insurance', 'PA1 and PA6 certificates if they spray weedkiller', 'References from regular clients', 'Clear price per visit'],
    ask: 'Is the price per visit fixed, and does it include green waste removal?',
  },
  turfing: {
    does: 'Turfing and seeding contractors prepare ground and lay turf or sow seed for lawns, verges and sports areas.',
    jobs: ['Turf laying', 'Seeding and hydroseeding', 'Soil preparation and levelling', 'Wildflower meadows and turf'],
    checks: ['Public liability insurance', 'Turf supplied to a recognised grade and spec', 'Soil preparation method statement', 'References for similar sized areas'],
    ask: 'How will the ground be prepared, and what aftercare and watering do you advise?',
  },
  'artificial-grass': {
    does: 'Artificial grass installers lay synthetic lawns, play areas and pet areas on a prepared base.',
    jobs: ['Lawn replacement', 'Play area and school installations', 'Pet-friendly grass', 'Base preparation and edging'],
    checks: ['Public liability insurance', 'Product guarantee from the manufacturer', 'Description of the sub-base and drainage', 'Examples of similar installations'],
    ask: 'What sub-base will go under the grass, and what is the guarantee on both the product and the installation?',
  },
  surfacing: {
    does: 'Surfacing contractors lay tarmac, resin bound and other hard surfaces for driveways, car parks and paths.',
    jobs: ['Tarmac driveways and car parks', 'Resin bound and resin bonded surfaces', 'Block paving and imprinted concrete', 'Line marking and repairs'],
    checks: ['Public liability and employers liability insurance', 'Written specification for depth, base and drainage', 'SuDS compliant or permeable options for front gardens', 'Guarantees on workmanship'],
    ask: 'What depth and type of base will you lay, and is the finished surface permeable?',
  },
  walling: {
    does: 'Walling, brickwork and stonemasonry contractors build garden walls, retaining walls, piers and stone features.',
    jobs: ['Garden and boundary walls', 'Retaining walls', 'Stone and brick features', 'Repointing and repairs'],
    checks: ['Public liability insurance', 'Engineer details for tall or retaining walls', 'Experience with the stone or brick type specified', 'Photos of finished walls'],
    ask: 'Does the wall need an engineer or planning permission, and what foundation will you build?',
  },
  'decking-timber': {
    does: 'Decking and timber structure specialists build decks, pergolas, gazebos and other timber features.',
    jobs: ['Decking and raised platforms', 'Pergolas and gazebos', 'Timber screens and arbours', 'Balustrades and steps'],
    checks: ['Public liability insurance', 'Treated or durable timber with a guarantee', 'Understanding of height rules for raised decks', 'Fixings suited to the ground and weather'],
    ask: 'What timber and fixings will you use, and how long is the guarantee?',
  },
  drainage: {
    does: 'Drainage and SuDS contractors install and repair surface water drainage, soakaways, swales and sustainable drainage features.',
    jobs: ['Soakaways and French drains', 'Surface water drainage', 'SuDS features such as swales and rain gardens', 'Drain surveys and repairs'],
    checks: ['Public liability and employers liability insurance', 'Percolation test or design to local authority requirements', 'CHAS or SMAS for contractor work', 'Competence in confined space work where needed'],
    ask: 'Has the ground been tested for drainage, and does the design meet the local authority requirements?',
  },
  'green-roofs': {
    does: 'Green roof and living wall specialists design and install planted roofs and walls on buildings.',
    jobs: ['Sedum and wildflower green roofs', 'Intensive roof gardens', 'Living walls', 'Maintenance of green roofs'],
    checks: ['Public liability insurance', 'Waterproofing and warranty details agreed with the roofing contractor', 'Working at height competence', 'Maintenance plan'],
    ask: 'Who is responsible for waterproofing, and what maintenance is needed to keep the warranty?',
  },
  'water-features': {
    does: 'Water feature and pond specialists build ponds, fountains, streams and natural swimming areas.',
    jobs: ['Garden ponds and streams', 'Fountains and pumps', 'Lining and filtration', 'Pond maintenance'],
    checks: ['Public liability insurance', 'Qualified electrician for pumps and lighting', 'Safety measures where children use the garden', 'Examples of finished features'],
    ask: 'Who will do the electrics, and what safety measures will you put in for children and pets?',
  },
  lighting: {
    does: 'External and garden lighting specialists design and install lighting for gardens, paths and buildings.',
    jobs: ['Garden and path lighting', 'Security lighting', 'Architectural lighting', 'Low voltage systems'],
    checks: ['Electrician registered with NICEIC, NAPIT or similar', 'Public liability insurance', 'Installation certificate on completion', 'Weatherproof fittings with a rating suited to outdoors'],
    ask: 'Will I receive an electrical installation certificate, and what IP rating are the fittings?',
  },
  ecology: {
    does: 'Ecology and biodiversity consultants survey sites for wildlife and plan how development can protect and improve habitats.',
    jobs: ['Preliminary ecological appraisals', 'Protected species surveys', 'Biodiversity net gain assessments', 'Habitat management plans'],
    checks: ['Membership of CIEEM', 'Licences from Natural England for protected species work where needed', 'Professional indemnity insurance', 'Reports that planning authorities accept'],
    ask: 'Are the surveys carried out in the correct season, and will the report be accepted by the planning authority?',
    insurance: ['Surveys and reports that clients and planning authorities rely on are advice, so professional indemnity insurance is the cover most clients ask an ecologist for, usually alongside public liability for work on site. Ask to see the certificate, the limit of cover and the dates.', 'A broker can confirm that the policy covers the kind of reports the consultant writes. This is general guidance, not insurance advice.'],
  },
  'arb-consultant': {
    does: 'Arboricultural consultants survey trees and write reports for planning, safety and development projects.',
    jobs: ['Tree surveys to BS 5837', 'Arboricultural impact assessments', 'Tree protection plans', 'Tree risk assessments'],
    checks: ['Membership of the Arboricultural Association or Institute of Chartered Foresters', 'Professional indemnity insurance', 'Competence with BS 5837 for development sites', 'Reports accepted by local authorities'],
    ask: 'Will the report follow BS 5837, and have you worked with this planning authority before?',
    insurance: ['Tree reports are advice that clients and local authorities rely on, so professional indemnity insurance is the cover most clients ask an arboricultural consultant for, usually alongside public liability for site visits. Ask to see the certificate, the limit of cover and the dates.', 'A broker can confirm that the policy covers the reports being written. This is general guidance, not insurance advice.'],
  },
  surveying: {
    does: 'Land and topographical surveyors measure sites and produce accurate drawings and models for design and construction.',
    jobs: ['Topographical surveys', 'Boundary and level surveys', 'Setting out', 'Drone and laser scan surveys'],
    checks: ['Membership of RICS or a similar professional body', 'Professional indemnity insurance', 'Drawings delivered in the CAD format you need', 'Stated accuracy of the survey'],
    ask: 'What accuracy will the survey achieve, and in which file format will I receive the drawing?',
  },
  'invasive-species': {
    does: 'Invasive weed control specialists treat and remove species such as Japanese knotweed, giant hogweed and Himalayan balsam.',
    jobs: ['Japanese knotweed treatment and removal', 'Survey and management plans', 'Giant hogweed and balsam control', 'Insurance backed guarantees'],
    checks: ['Property Care Association membership', 'PA1 and PA6 for herbicide spraying', 'Waste carrier registration for removal', 'Insurance backed guarantee for treatment'],
    ask: 'Is the guarantee insurance backed, and what happens to the waste that is removed?',
  },
  'rail-highways': {
    does: 'Rail and highways vegetation management contractors manage trees and plants alongside roads and railways.',
    jobs: ['Roadside verge and hedge cutting', 'Trackside vegetation clearance', 'Tree work near live infrastructure', 'Traffic management'],
    checks: ['Sentinel card for work on the railway', 'Street works and traffic management qualifications (NRSWA, Chapter 8)', 'CHAS, SMAS or similar', 'Public liability and employers liability insurance'],
    ask: 'Do your teams hold current Sentinel and street works cards, and can you work within possession times?',
  },
  'waste-muckaway': {
    does: 'Waste, skip and muckaway services remove soil, rubble and green waste from sites and gardens.',
    jobs: ['Skip hire', 'Muckaway and soil removal', 'Green waste disposal', 'Site clearance'],
    checks: ['Environment Agency waste carrier registration', 'Waste transfer notes issued for every load', 'Licensed disposal sites', 'Public liability insurance'],
    ask: 'Are you a registered waste carrier, and will I get a waste transfer note for each load?',
  },
  'biohazard-cleaning': {
    does: 'Specialist cleaning and biohazard contractors remove needles, sharps and contaminated waste so that grounds and landscaping work can go ahead safely.',
    jobs: ['Needle and sharps sweeps before vegetation clearance', 'Removal of contaminated bedding and waste', 'Cleaning of bodily fluids', 'Decontamination and hoarding or void clearance'],
    checks: ['Waste carrier registration for removal', 'Training in handling sharps and biohazard waste', 'Public liability and employers liability insurance', 'Waste transfer notes for hazardous waste'],
    ask: 'Are you a registered waste carrier, and how do you dispose of sharps and contaminated waste?',
  },
  'pest-control': {
    does: 'Pest controllers deal with rodents, insects and other pests in gardens, buildings and commercial sites.',
    jobs: ['Rat and mouse control', 'Insect treatments', 'Mole and rabbit control', 'Proofing and prevention'],
    checks: ['BPCA membership or RSPH qualification', 'Public liability insurance', 'Safe use of rodenticides in line with industry guidance', 'Written treatment plan'],
    ask: 'What treatment will you use, and is it safe around children, pets and wildlife?',
  },
  consultancy: {
    does: 'Landscape and grounds consultants give independent advice on design, maintenance, tendering and contract management.',
    jobs: ['Maintenance specifications and tenders', 'Contract management', 'Audits of grounds contracts', 'Sports turf and amenity advice'],
    checks: ['Relevant chartered or professional body membership', 'Professional indemnity insurance', 'Independence from the contractors being appointed', 'References from similar projects'],
    ask: 'Do you have any financial interest in the contractors you recommend, and what professional indemnity cover do you hold?',
    insurance: ['Consultants give advice that clients and contractors rely on, so professional indemnity insurance is the cover most clients ask for. It covers a claim that advice, a specification or a report caused a loss. Public liability does not cover that, and it is usually asked for as well, for injury or damage caused on a site visit.', 'Ask to see the certificate and check the limit of cover and the dates. A broker can confirm the policy suits the advice being given. This is general guidance, not insurance advice.'],
  },
  inspections: {
    does: 'Inspection and audit services check play areas, trees, sites and works for safety and quality.',
    jobs: ['Play area inspections', 'Tree safety inspections', 'Site health and safety audits', 'Quality and defects inspections'],
    checks: ['RPII registration for play inspections', 'Arboricultural qualifications for tree inspections', 'Professional indemnity insurance', 'Clear written reports with photos'],
    ask: 'What qualification do you hold for this type of inspection, and how soon will I receive the report?',
  },
};
