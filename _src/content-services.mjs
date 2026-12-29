// Service pages. Every claim here must be true and approved: no invented clients or numbers.

const commonModels = `
<p>Every engagement starts small. You only go further if the first step was useful.</p>
<ul class="models">
  <li><strong>Diagnostic session · 60–90 minutes.</strong> One problem, looked at properly. You leave with the problem stated clearly, the likely causes, and the next few moves.</li>
  <li><strong>Problem-solving sprint · a few weeks.</strong> I work alongside your team on one defined problem, from diagnosis to a working fix. The length is agreed up front, based on the problem.</li>
  <li><strong>Team workshops.</strong> Case-based sessions for leadership and sales teams on the same methods.</li>
</ul>`;

export const SERVICES = [
  {
    slug: 'sales-systems',
    short: 'Sales systems',
    nav: 'Sales systems & sales teams',
    title: 'Sales Systems Consultant for Founders | Aswin K. R.',
    description: 'Make sales work without the founder: a clear lead-to-close process, a team with owned targets and a weekly review. For founders in the UAE, GCC and Kerala.',
    h1: 'Sales that don’t depend on the founder',
    serviceType: 'Sales process and sales team consulting',
    summary: 'A written lead-to-close process, a sales team with owned targets, and a weekly review that shows problems early.',
    wa: 'Hi Aswin, I read your Sales systems page and would like to talk about our sales.',
    lead: `If revenue rises and falls with how much time you personally spend selling, you don’t have a sales system yet. I help founders and leadership teams build one: a defined process from lead to close, a team with clear roles and targets, and a weekly rhythm that shows problems before the month is lost.`,
    signs: [
      'Sales swing from month to month, and nobody can say in advance why.',
      'The founder still closes most deals, or steps in to rescue them.',
      'Leads arrive on WhatsApp, calls and forms, and many are never followed up.',
      'The team is busy, but conversion is low and targets are missed quietly.',
      'New salespeople take months to become useful because nothing is written down.',
    ],
    forWho: [
      'Founders with real demand (paying customers and a steady flow of leads) whose sales still run through them.',
      'SMEs and scale-ups whose sales team has outgrown informal management.',
      'Inside sales, telesales and WhatsApp-led sales, in B2C or short-cycle B2B.',
    ],
    notFor: [
      'Pre-product ideas with no customers yet.',
      'Anyone looking for a commission-only salesperson. I build the system; your team sells.',
      'Long enterprise sales cycles with complex procurement.',
    ],
    process: [
      ['Diagnose', 'Look at your pipeline data, read and listen to real sales conversations, and map how a lead actually becomes a customer today.'],
      ['Find the constraint', 'Identify the one or two stages where most deals are lost or stall, and what each one costs you.'],
      ['Design the system', 'Stages with clear entry and exit rules, roles, targets, scripts for the common objections, and a short list of numbers to review.'],
      ['Run it with the team', 'Put it to work in live selling, review weekly, and adjust what doesn’t hold up.'],
      ['Hand over', 'Leave it with an owner on your team, written down, so it keeps running without me.'],
    ],
    deliverables: [
      'A lead-to-close process map with stage definitions and exit criteria',
      'A pipeline or CRM structure that matches the process, plus the 5–7 numbers to review weekly',
      'Team structure, roles and targets',
      'Playbooks and scripts for the most common objections',
      'A weekly sales review format the team can run without me',
      'A ranked list of fixes, each with an owner',
    ],
    proof: [
      'I manage a ₹100 Cr+ annual P&L at a consumer EdTech company, overseeing digital funnels and sales teams.',
      'I set up the cross-functional squad that built a new revenue vertical from zero. Its design became the template for the rest of the organisation.',
      'I have led 130+ people across a tribe–squad organisation.',
    ],
    cases: ['new-revenue-vertical', 'stalled-category'],
    faqs: [
      ['Will you sell for us?', 'No. I design the sales system and work with your team until it runs. Your team does the selling, which is what makes the result last.'],
      ['Do we need to change our CRM?', 'Usually not. The aim is to make the tool you already use reflect your real sales process. I only suggest changing tools when the current one blocks the process.'],
      ['Can you help us hire a head of sales?', 'Yes, by defining the role, the targets and what good looks like in the first 90 days, so you hire against a clear brief rather than a feeling.'],
      ['Do you work remotely?', 'Yes. I work with teams in the UAE, the wider GCC and Kerala over video calls and WhatsApp.'],
    ],
  },
  {
    slug: 'growth-funnels',
    short: 'Growth & funnels',
    nav: 'Growth & funnels',
    title: 'Growth & Funnel Consultant for Founders | Aswin K. R.',
    description: 'Growth getting expensive? Map your funnel stage by stage, find the biggest leak in numbers and fix it first. Funnel consulting for founders in the UAE, GCC and Kerala.',
    h1: 'Find where your funnel leaks, and fix that first',
    serviceType: 'Growth and sales funnel consulting',
    summary: 'A stage-by-stage view of your funnel in numbers, the biggest leak found, and experiments to fix it.',
    wa: 'Hi Aswin, I read your Growth & funnels page and would like to talk about our funnel.',
    lead: `When growth gets expensive, the usual reaction is to spend more on ads. The cheaper fix is often further down the funnel: slow replies to new leads, weak follow-up, an offer that doesn’t match the audience, or a handover between marketing and sales where leads disappear. I map your funnel stage by stage, find the biggest leak in numbers, and help your team fix it.`,
    signs: [
      'Cost per customer keeps rising while revenue stays flat.',
      'You get plenty of leads but too few become customers.',
      'Marketing and sales blame each other for the numbers.',
      'Nobody can tell you the conversion rate at each stage.',
      'Channels get tested and dropped without a clear verdict.',
    ],
    forWho: [
      'D2C and B2C founders who spend on paid acquisition.',
      'Businesses that sell through WhatsApp, calls or an inside sales team.',
      'Teams that have data but no clear picture of where growth is lost.',
    ],
    notFor: [
      'New businesses with no traffic or leads yet.',
      'Anyone looking for an agency to run their ads.',
      'Teams that want quick growth hacks without measuring results.',
    ],
    process: [
      ['Map the funnel', 'Write down every stage from first touch to payment and repeat purchase, with real numbers from the last 30–60 days.'],
      ['Find the biggest leak', 'Compare drop-offs and their cost, and pick the leak you can actually influence.'],
      ['Ask why', 'Break the leak into its possible causes with an issue tree, and check each against data and customer conversations.'],
      ['Test', 'Run one experiment at a time, with an owner, a metric and a decision rule agreed before it starts.'],
      ['Keep what works', 'Build the winners into the process, and set up a simple weekly view so the next leak shows up early.'],
    ],
    deliverables: [
      'A funnel map with stage-wise conversion and cost',
      'An issue tree of causes for the biggest leak',
      'An experiment plan with owners, metrics and decision rules',
      'Rules for how fast new leads get a reply, and how follow-up works',
      'A one-page weekly funnel dashboard specification',
    ],
    proof: [
      'I oversee digital funnels and sales teams inside a ₹100 Cr+ annual P&L at a consumer EdTech company.',
      'I spent 8+ years helping scale that company from an early stage to 15M+ learners.',
      'I built a content partnerships programme that onboarded 25+ partners as a distribution channel.',
      'I run my own D2C venture, Bhoomi’s Spice Garden.',
    ],
    cases: ['partnerships', 'new-revenue-vertical'],
    faqs: [
      ['Do you run ads for us?', 'No. I work on the whole funnel and the decisions behind it. Your team or agency keeps running the channels.'],
      ['What data do you need to start?', 'Whatever you already have: ad platform reports, CRM or spreadsheet exports, WhatsApp or call logs. Rough numbers are enough to find the biggest leak.'],
      ['Which channels do you work with?', 'Any channel that brings you leads or orders: paid social, search, marketplaces, partnerships, referrals and WhatsApp. The method is the same.'],
      ['Do you work remotely?', 'Yes. I work with teams in the UAE, the wider GCC and Kerala over video calls and WhatsApp.'],
    ],
  },
  {
    slug: 'business-pnl',
    short: 'Business & P&L',
    nav: 'Business & P&L consulting',
    title: 'Business & P&L Consultant for Founders | Aswin K. R.',
    description: 'Revenue growing but cash still tight? Read your P&L like an operator: unit economics, pricing, cost to serve and the decisions that move the numbers.',
    h1: 'Growth that makes money, not just revenue',
    serviceType: 'Business strategy and P&L consulting',
    summary: 'Your P&L broken into drivers, unit economics by product and channel, and the decisions that would change the numbers most.',
    wa: 'Hi Aswin, I read your Business & P&L page and would like to talk about our numbers.',
    lead: `Revenue growth can hide a business that loses more on every sale. I help founders and leadership teams read their P&L the way an operator does: where margin is made and lost, what it really costs to win and serve a customer, and which decisions would change the numbers most. I manage a ₹100 Cr+ annual P&L myself, so this is the work I do every week.`,
    signs: [
      'Revenue is growing, but cash is always tight.',
      'You don’t know which products, channels or customers actually make money.',
      'Prices were set once and never revisited.',
      'Costs grew with headcount, and nobody owns them.',
      'The monthly numbers get reported, but they don’t lead to decisions.',
    ],
    forWho: [
      'Founders and leadership teams of businesses with at least a year of revenue history.',
      'Businesses deciding on a new product line, a price change or a new market, including entry into the GCC.',
      'Teams that want a regular monthly review that ends in decisions.',
    ],
    notFor: [
      'Statutory accounting, audit or tax filing. Keep your accountant for that.',
      'Fundraising introductions on their own.',
    ],
    process: [
      ['Break down the P&L', 'Turn the P&L into a driver tree: volume, price, mix, acquisition cost, cost to serve and overheads.'],
      ['Find where money is made and lost', 'Unit economics by product, channel or customer segment, using your own data.'],
      ['Rank the levers', 'Estimate the impact and effort of each lever: pricing, mix, cost to serve, channel spend, team structure.'],
      ['Decide', 'Turn the analysis into a small number of decisions, each with an owner and a date.'],
      ['Review monthly', 'Set up a monthly business review that tracks the decisions, not just the numbers.'],
    ],
    deliverables: [
      'A driver tree of your P&L',
      'A unit economics model by product, channel or segment',
      'A ranked list of levers with estimated impact',
      'Pricing and cost-to-serve recommendations',
      'A monthly business review format',
      'For expansion questions: a structured market-entry assessment',
    ],
    proof: [
      'I manage a ₹100 Cr+ annual P&L at a consumer EdTech company.',
      'I lead a programme to cut that company’s cost to serve each learner without hurting outcomes.',
      'I built a market-entry assessment of the GCC upskilling market for leadership.',
      'MBA in Strategy & Consulting at BITS Pilani (in progress), and an Executive Certificate in Business Analytics from IIM Visakhapatnam.',
    ],
    cases: ['cost-to-serve', 'gcc-market-entry'],
    faqs: [
      ['Are you an accountant?', 'No. I work on the business decisions behind the numbers. Your accountant or CA stays responsible for books, audit and tax.'],
      ['Can you help us decide whether to enter a new market?', 'Yes. I size the opportunity and assess demand, competition and entry routes, so the decision is made on evidence.'],
      ['How do you handle confidential numbers?', 'Your data stays between us and is used only for the work. I’m happy to sign an NDA before you share anything.'],
      ['Do you work remotely?', 'Yes. I work with teams in the UAE, the wider GCC and Kerala over video calls and WhatsApp.'],
    ],
  },
  {
    slug: 'ai-automation',
    short: 'AI automation',
    nav: 'AI workflow automation',
    title: 'AI Workflow & Process Automation | Aswin K. R.',
    description: 'Automate the repeated work around sales and operations, such as lead routing, follow-ups, call summaries and reports, with AI tools that fit your existing stack.',
    h1: 'Automate the repetitive work around sales and operations',
    serviceType: 'AI workflow and business process automation consulting',
    summary: 'The few workflows worth automating, designed around your tools and checked for real time saved.',
    wa: 'Hi Aswin, I read your AI automation page and would like to talk about automating our workflows.',
    supporting: true,
    lead: `AI tools pay off when they remove a specific, repeated task that slows your team down: qualifying and routing leads, drafting follow-ups, summarising calls, preparing reports. I help you pick the few workflows worth automating, design them around the tools you already use, and check that they actually save time. This is a supporting service, usually alongside sales, growth or P&L work.`,
    signs: [
      'Your team spends hours each week building the same reports by hand.',
      'New leads wait because someone has to read and route them.',
      'Follow-ups depend on someone remembering.',
      'You’ve tried AI tools, but nothing stuck.',
    ],
    forWho: [
      'Teams that already have a clear, repeated process.',
      'Businesses running sales and operations on a CRM, spreadsheets or WhatsApp Business.',
    ],
    notFor: [
      'Building a custom AI product.',
      'Automating a process that isn’t defined yet. Fix the process first, then automate it.',
    ],
    process: [
      ['List the repeated work', 'Write down the tasks your team repeats each week, and how long they take.'],
      ['Pick one to three', 'Choose the workflows with the biggest time saving and the lowest risk.'],
      ['Design the workflow', 'Tools, prompts, data access and human checks, using what you already have where possible.'],
      ['Pilot', 'Run it with the team on real work, and measure the time saved and the errors.'],
      ['Roll out', 'Keep what works, write it down, and give it an owner.'],
    ],
    deliverables: [
      'A shortlist of workflows worth automating, with estimated time saved',
      'Workflow designs with the human checks built in',
      'A pilot set up with your team using existing or no-code tools',
      'Simple checks on usage and output quality',
    ],
    proof: [
      'I lead learning work at a consumer EdTech company that includes adopting AI-assisted content.',
      'I wrote a practical cheat sheet on AI models and token economics for business decisions.',
      'I am building an AI study system for UPSC aspirants as a personal project.',
    ],
    cases: [],
    faqs: [
      ['Which tools do you use?', 'Whatever fits your stack and budget: general AI assistants, automation platforms and your CRM’s built-in features. I don’t resell any tool.'],
      ['Is our data safe?', 'We decide together what data each tool may see, and keep sensitive data out of any tool that isn’t approved for it.'],
      ['Can this be a standalone project?', 'It can, but it works best once the sales or operations process is clear. That is why I usually pair it with sales, growth or P&L work.'],
    ],
  },
];

export { commonModels };
