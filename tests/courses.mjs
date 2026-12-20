// Test courses. Each topic has a pattern that a correct section must match.
// The pattern is checked against "book | chapter > section".
// null: no section in our books covers this, so the right answer is to say so.
// [pattern]: a section is right, and so is saying nothing was found.
//
// TUNE and SEEN were used while building the search, so their scores flatter it.
// SEEN started as a held-back set: the search scored 63% on it at first, and those failures drove the fixes.
// FRESH was labelled from the books' contents pages before the search had ever run on it.
// It scored 61 of 80 on its first run and was used for tuning after that.

export const TUNE = [
  { course: "Principles of Economics", topics: [
    ["Scarcity and opportunity cost", /scarcity|choices based on/i], ["Supply and demand", /demand.*supply/i], ["Price elasticity of demand", /price elasticity/i],
    ["Consumer choice and utility", /consumer choice|consumption choice/i], ["Costs of production", /cost/i], ["Perfect competition", /perfect(ly)? compet/i], ["Monopoly", /monopol/i],
    ["Externalities and pollution", /externalit|pollution/i], ["GDP and economic growth", /economic growth|gdp|gross domestic/i], ["Inflation", /inflation/i], ["Monetary policy and central banks", /monetary policy|central bank/i]] },
  { course: "Introductory Statistics", topics: [
    ["Descriptive statistics", /descriptive/i], ["Probability rules", /probability/i], ["Binomial distribution", /binomial/i], ["Normal distribution", /normal distribution/i], ["Central limit theorem", /central limit/i],
    ["Confidence intervals for a mean", /confidence interval.*(mean|normal|t dist|single)|single population mean/i], ["Hypothesis testing", /hypothesis/i], ["Chi-square test of independence", /independence/i], ["Linear regression", /regression/i], ["One-way ANOVA", /one-way anova/i]] },
  { course: "Human Anatomy", topics: [
    ["Cell membrane transport", /cell membrane|transport/i], ["Skeletal muscle contraction", /muscle (fiber )?contraction|muscle.*tension/i], ["Action potentials in neurons", /action potential/i], ["Cardiac cycle", /cardiac cycle/i],
    ["Gas exchange in the lungs", /gas exchange/i], ["Kidney filtration and urine formation", /urine formation|kidney/i], ["Endocrine glands", /endocrine/i]] },
  { course: "Engineering Physics", topics: [
    ["Interference of light", /interference/i], ["Diffraction grating", /diffraction grating/i], ["Polarization", /polarization/i], ["Schrodinger equation", /schr/i], ["Particle in a box", /particle in a box/i],
    ["Semiconductors and band theory", /band theory|semiconductor/i], ["Lasers", /laser/i], ["Maxwell equations", /maxwell/i], ["Fibre optics", /total internal reflection|fiber/i], ["Ultrasonics", /ultrasound/i]] },
  { course: "Introduction to Computer Science", topics: [
    ["Algorithm complexity", /computer science.*(algorithm|complexity)/i], ["Sorting algorithms", /computer science.*algorithm/i], ["Binary search trees", null], ["Hash tables", null],
    ["Relational databases and SQL", /relational database/i], ["Operating system scheduling", /operating system/i], ["Dijkstra shortest path", null]] },
  { course: "Fisica universitaria", topics: [
    ["Leyes de Newton", /newton/i], ["Conservacion de la energia", /conservaci[oó]n de la energ/i], ["Movimiento armonico simple", /arm[oó]nico simple/i], ["Ley de Gauss", /gauss/i]] },
  { course: "Law and arts", topics: [["Medieval French poetry", null], ["Maritime insurance claims", null], ["Sitar tuning techniques", null], ["Roman aqueduct masonry", null]] },
];

export const SEEN = [
  { course: "An Introduction to Microeconomics", source: "IIT Kanpur, https://nptel.ac.in/courses/109104125", topics: [
    ["What is Economics ?", /economics.*what is economics/i], ["Supply and Market Supply", /economics.*(demand.*supply|supply.*demand)/i], ["Implications of Market Equilibrium", /economics.*(equilibrium|demand.*supply)/i],
    ["Towards Consumer Theory", /economics.*consum/i], ["Preferences as a Mathematical Construct", [/economics.*(indifference|consumption choices|consumer)/i]], ["Utility Maximization", /economics.*(consumption choices|consumer choice|utility)/i],
    ["Effect of Income on Quantity Demanded", /economics.*(changes in income|shifts in demand)/i], ["Axioms/ Assumptions Continued", null], ["Elasticity of Scale", [/economics.*(elasticity|long run)/i]],
    ["Factor Demand Function", [/economics.*(theory of labor|demand and supply at work|shifts in demand)/i]], ["Profit Maximization in Short Run Through Graphs", /economics.*(output decision|profit.maximiz)/i], ["Profit Maximization and Returns to Scale", /economics.*(long run|output decision|profit.maximiz)/i]] },
  { course: "Business Statistics", source: "IIT Roorkee, https://nptel.ac.in/courses/110107114", topics: [
    ["Introduction to Statistics and Data", /statistics.*(definitions of statistics|data, sampling|sampling and data)|what (is|are) (data|statistic)/i], ["Measures of Central Tendency- Part 2", /measures of (the )?(center|central)/i], ["Numerical Descriptive Measures", /statistic.*(measures of|descriptive)/i],
    ["Probability Distributions- Part 1", /(probability distribution|random variable|distribution)/i], ["Chapter Concepts - Probability Distributions", /(probability distribution|random variable|distribution)/i], ["Method of Estimation", [/confidence interval|estimat/i]],
    ["Hypothesis Testing Process-I", /hypothes/i], ["Hypothesis Testing-One sample Test", /hypothesis testing with one sample/i], ["Hypothesis Testing: Two sample test-III", /hypothesis testing with two samples/i], ["Analysis of variance-I", /anova|f distribution/i],
    ["A Factorial Design-I", [/anova|experimental design/i]], ["Simple linear regression -I", /regression|linear equations|correlation/i]] },
  { course: "Human Physiology", source: "IISER Pune, https://nptel.ac.in/courses/102106340", topics: [
    ["Introduction to Homeostasis - Part : 1", /homeostasis/i], ["How does the heart muscle work? Part : 1", /cardiac muscle|> [\d.]* ?.*heart/i], ["Rhythemicity of heart beat - Part 1", /cardiac|heart/i], ["Hemodynamics and Regulation - Part 3", /blood (flow|pressure|vessel)|vascular|hemodynamic/i],
    ["Lymphatic system", /lymphatic/i], ["Excretory system : Nephron - Part 2.1", /kidney|nephron|urin|excret/i], ["Physiology and Introduction of Respiration - Part 1", /respirat|breathing|gas exchange/i], ["Respiration - Part 3", /respirat|breathing|gas exchange/i],
    ["Secretory functions of alimentary tract- Part 1", /digest|stomach|intestin/i], ["Secretory functions of Liver & Gallbladder", /liver/i], ["Hormones of adrenal cortex - Part : 1", /adrenal/i], ["Course Summary", null]] },
  { course: "Engineering Physics I", source: "IIT Roorkee, https://nptel.ac.in/courses/122107035", topics: [
    ["Polarization", /physics.*polarization/i], ["Acoustics", /physics.*sound/i], ["Interference", /physics.*interference/i], ["Diffraction", /physics.*diffraction/i], ["Thermal Physics", /physics.*(temperature|heat|thermal|thermodynamic)/i], ["Fluid Mechanics", /physics.*fluid/i],
    ["Special Relativity", /physics.*relativity/i], ["Geometrical Optics", /physics.*(geometric optics|reflection|refraction|lens|mirror|nature of light)/i]] },
  { course: "Principles of Chemical Science", source: "MIT OpenCourseWare 5.111SC", topics: [
    ["The Atom", /chemistry.*atom/i], ["Chemical Bonding & Structure", /chemistry.*(bond|molecular structure)/i], ["Thermodynamics & Chemical Equilibrium", /chemistry.*(thermodynamic|equilibri|free energy)/i],
    ["Transition Metals & Oxidation-Reduction Reactions", /chemistry.*(transition metal|oxidation|redox)/i], ["Chemical Kinetics", /chemistry.*(kinetics|reaction rate|rate law)/i]] },
  { course: "Basic Organic Chemistry", source: "IIT Guwahati, https://nptel.ac.in/courses/104103071", topics: [
    ["Electronic Structure and Covalent Bonding", /chemistry.*(covalent|bond|atomic structure|electronic structure)/i], ["Acids and Bases", /chemistry.*acid/i], ["Alkanes and Alkyl Halides", /chemistry.*(alkane|alkyl halide|organohalide)/i], ["Alkenes and Alkynes", /chemistry.*(alkene|alkyne)/i],
    ["Alcohols, Amines, Ethers and Epoxides", /chemistry.*(alcohol|amine|ether|epoxide)/i], ["Carbonyl Compounds", /chemistry.*(carbonyl|aldehyde|ketone)/i], ["Benzenes and Substituted Benzenes", /chemistry.*(benzene|aromatic)/i], ["Stereochemistry", /chemistry.*(stereo|chiral|enantiomer|handedness)/i],
    ["Methods for Structure Determination", /chemistry.*(structure determination|spectroscop|spectrometr)/i], ["Lipids", /lipid/i], ["Carbohydrates", /carbohydrate/i], ["Amino Acids, Peptides and Proteins", /amino acid|peptide|protein/i]] },
  { course: "Data Structure and Algorithms using Java", source: "IIT Kharagpur, https://nptel.ac.in/courses/106105225", topics: [
    ["1D array, list and vector, 2D matrices and tables of objects", [/computer science.*data structures|python.*(list|nested)/i]], ["Java implementation of 1D and 2D arrays and its operations", [/computer science.*data structures|python.*list/i]],
    ["Linked lists and its various operations, stack and queue", [/computer science.*data structures/i]], ["Java implementation of linked lists, stack and queue", [/computer science.*data structures/i]], ["Binary trees: Representation and operations", [/computer science.*data structures/i]],
    ["Java implementation of binary trees and its variations", [/computer science.*data structures/i]], ["Graph : Structure, representation and operations", [/computer science.*data structures|contemporary.*graph/i]], ["Java implementations of graph data structures", [/computer science.*data structures/i]],
    ["Searching and sorting algorithms", /computer science.*algorithm/i], ["Java implementation of Part-I algorithms", [/computer science.*algorithm/i]], ["Greedy algorithms, shortest path algorithms", /computer science.*algorithm/i], ["Java implementation of Part-II algorithms", [/computer science.*algorithm/i]]] },
  { course: "Psychology of Learning", source: "IIT Kharagpur, https://nptel.ac.in/courses/109105204", topics: [
    ["Learning Principles", /psychology.*learning/i], ["Motivation: Concept, Theories and types", /motivat/i], ["Sustainable Learning Habits of Mind", [/psychology.*learning/i]], ["Memory & Cognition", /psychology.*(memory|cognition)/i],
    ["Critical & Reflective thinking, Problem solving and Concept- mapping", /problem.solving|critical thinking/i], ["Learners' Diversity & Inclusive Education", [/divers|education/i]], ["Advantages of Inclusive education for individuals and society", [/education/i]],
    ["Transformative Learning Theory", [/psychology.*learning/i]], ["Experiential Learning-(EL)", [/psychology.*learning/i]], ["Multimedia Learning-(ML)", [/psychology.*learning/i]], ["Social Interaction and Collaborative Learning", [/learning|social interaction/i]], ["Personalized Learning- (PL)", [/psychology.*learning/i]]] },
  { course: "Marketing Management - I", source: "IIT Kanpur, https://nptel.ac.in/courses/110104068", topics: [
    ["Defining Marketing", /marketing.*(marketing process|marketing concept|marketing mix)|what is marketing/i], ["Introduction to Competitor Analysis", /competit/i], ["Introduction To Marketing Information System", /marketing information|marketing research/i], ["Causal Research", /marketing.*research/i],
    ["Introduction to Consumer Behaviour and Need Recognition", /consumer|buying/i], ["Service Consumption", /marketing.*service/i], ["Consumer Decision-Making Process Revisited", /consumer.*decision|buying behavior/i], ["Introduction to Marketing Strategy", /marketing.*(strateg|plan)/i]] },
];

export const FRESH = [
  { course: "Principles of Macroeconomics", source: "Saylor Academy ECON102, https://learn.saylor.org/mod/page/view.php?id=81763", topics: [
    ["Unit 1: Introduction to Economics", /economics.*(what is economics|welcome to economics|introduction)/i], ["Unit 2: Macroeconomics: Gross Domestic Product, Inflation, and Unemployment", /economics.*(gross domestic|gdp|inflation|unemployment|macroeconomic)/i],
    ["Unit 3: Aggregate Demand, Supply, and Equilibrium", /aggregate/i], ["Unit 4: Money, Banking, and Monetary Policy", /economics.*(money|bank|monetary)/i], ["Unit 5: Fiscal Policy", /economics.*(fiscal|government budgets)/i],
    ["Unit 6: International Trade and Finance", /economics.*(trade|international|exchange rate|globalization)/i]] },
  { course: "Single Variable Calculus", source: "MIT OpenCourseWare 18.01SC", topics: [
    ["Differentiation", /calculus.*(derivative|differentiation)/i], ["Applications of Differentiation", /calculus.*applications of derivatives/i], ["The Definite Integral and its Applications", /calculus.*(definite integral|applications of integration)/i],
    ["Techniques of Integration", /calculus.*techniques of integration/i], ["Exploring the Infinite", [/calculus.*(infinit|improper|series)/i]]] },
  { course: "Introduction to Molecular and Cellular Biology", source: "Saylor Academy BIO101, https://learn.saylor.org/mod/page/view.php?id=91289", topics: [
    ["Unit 1: Introduction to Biology", /biology.*(study of life|introduction to biology|science of biology|themes and concepts)/i], ["Unit 2: Basic Chemistry", /biology.*chemi|physiology.*chemi|chemistry.*(essential ideas|chemistry in context)/i], ["Unit 3: Biological Molecules", /(biological (macro)?molecules|macromolecules|building blocks of molecules)/i],
    ["Unit 4: Cells and Cell Membranes", /(cell membrane|plasma membrane|membranes?|cell structure)/i], ["Unit 5: Enzymes, Metabolism, Cellular Respiration", /(enzyme|metabolism|cellular respiration)/i], ["Unit 6: Photosynthesis", /photosynthesis/i],
    ["Unit 7: Cellular Reproduction: Mitosis", /(mitosis|cell (cycle|division|reproduction)|reproduction at the cellular)/i], ["Unit 8: Cellular Reproduction: Meiosis", /meiosis/i], ["Unit 9: Mendelian Genetics and Chromosomes", /(mendel|inheritance|chromosom|hered)/i], ["Unit 10: Gene Expression", /(gene expression|gene regulation|genes and proteins)/i]] },
  { course: "Introduction to Psychology", source: "Saylor Academy PSYCH101, https://learn.saylor.org/mod/page/view.php?id=61840", topics: [
    ["Unit 1: Scientific Foundations of Psychology", /psychology.*(what is psychology|history of psychology|research|introduction to psychology)/i], ["Unit 2: Biological Bases of Behavior", /psychology.*biopsychology|neuroscience/i], ["Unit 3: Sensation and Perception", /psychology.*(sensation|perception)/i], ["Unit 4: Learning", /psychology.*learning/i],
    ["Unit 5: Cognitive Psychology", /psychology.*(cognit|thinking|memory)/i], ["Unit 6: Developmental Psychology", /(psychology.*lifespan|lifespan development)/i], ["Unit 7: Motivation, Emotion, and Personality", /psychology.*(motivation|emotion|personality)/i], ["Unit 8: Clinical Psychology", /psychology.*(disorder|therapy|treatment|contemporary psychology|careers)/i],
    ["Unit 9: Social Psychology", /psychology.*social/i], ["Unit 10: Industrial and Organizational Psychology", /industrial/i], ["Unit 11: Health and Stress Psychology", /psychology.*(stress|health)/i]] },
  { course: "Introduction to Financial Accounting", source: "Saylor Academy BUS103, https://learn.saylor.org/mod/page/view.php?id=90271", topics: [
    ["Unit 1: Accounting Environment, Decision-Making, and Theory", /accounting.*(role of accounting|importance of accounting|principles, assumptions|users)/i], ["Unit 2: Recording Business Transactions", /accounting.*(recording transactions|transactions|journal)/i], ["Unit 3: Adjusting Entries", /accounting.*adjust/i],
    ["Unit 4: Completing the Accounting Cycle", /accounting.*(accounting cycle|closing)/i], ["Unit 5: Financial Reporting and Financial Statement Analysis", /financial statement/i], ["Unit 6: Accounting for Inventory \u2013 Measuring and Reporting", /accounting.*inventory/i], ["Unit 7: Receivables and Payables Identified", /accounting.*(receivable|payable|current liabilities)/i],
    ["Unit 8: Accounting for Property, Plant, and Equipment", /accounting.*(long-term assets|depreciation|tangible)/i], ["Unit 9: Long-Term Liabilities and Stockholders' Equity", /accounting.*(long-term liabilities|equity|stock)/i], ["Unit 10: Statement of Cash Flows", /cash flow/i]] },
  { course: "Concept of Management and Evolution of Management thought", source: "IISc Bangalore, https://nptel.ac.in/courses/122108038", topics: [
    ["Introduction - Concept of Management", /(manag|business).*(what do managers do|managers|history of management|management)/i], ["Management By Objectives", /objectives/i], ["Organizing & Organization", /organiz/i], ["Organizing - II", /organiz/i], ["Coordinating", [/manag.*(coordinat|organiz)/i]],
    ["Communication - I", /(manag|organizational|business).*communicat/i], ["Communication - II", /(manag|organizational|business).*communicat/i], ["Leadership", /leadership/i], ["Controlling", /control/i], ["Motivation and Organization Culture", /(motivat|culture)/i]] },
  { course: "Basics in Inorganic Chemistry", source: "IIT Bombay, https://nptel.ac.in/courses/104101121", topics: [
    ["Lecture 1 : Concept of Effective Nuclear Charge", /chemistry.*(periodic variation|electron configuration|effective nuclear|periodic)/i], ["Lecture 5 : Ellingham Diagram", null], ["Lecture 10 : Crystal Field Theory: Octahedral vs. Tetrahedral Complex", /chemistry.*(spectroscopic and magnetic properties|coordination)/i], ["Lecture 15 : Spectroscopic Term Symbol", null]] },
  { course: "Basics of Food and Nutrition", source: "Sri Ramachandra Institute, https://nptel.ac.in/courses/127106005", topics: [
    ["Definition of nutrition related terminologies and Classification of Foods", [/nutrition/i]], ["Methods of Cooking, Factors responsible for food selection", [/nutrition/i]], ["Food additives and Food preservation methods", [/food|preserv/i]],
    ["Composition, Nutrient Content and methods of preparation of Cereals, Pulses, Nuts and Oil seeds, Milk and milk products", [/nutri/i]], ["Composition, Nutrient Content and methods of preparation of meat, fish, poultry, eggs, fruits, vegetables, beverages", [/nutri/i]],
    ["Macronutrients \u2013 Occurrence in the body composition, classification, functions, dietary sources", /macronutrient|carbohydrate|protein|fats/i], ["Vitamins \u2013 Dietary Requirements ICMR, RDA , Bioavailability, Toxicity, Food Sources, Stability", /vitamin|micronutrient/i],
    ["Minerals \u2013 Dietary Requirements, Bioavailability, Toxicity, Food Sources, Stability. Water and Electrolytes", /mineral|micronutrient|electrolyte|hydration/i]] },
  { course: "Introduction To Operating Systems", source: "IIT Madras, https://nptel.ac.in/courses/106106144", topics: [
    ["Introduction", [/operating system/i]], ["Memory Management", /computer science.*memory management/i], ["Processes", /computer science.*process/i], ["Interrupts and Context Switching", [/computer science.*(process|operating|os concepts)/i]], ["Scheduling", [/computer science.*(process|operating|os concepts)/i]],
    ["Synchronization", [/computer science.*(process|concurren)/i]], ["Deadlocks", [/computer science.*(process|concurren)/i]], ["Operating System Security", /computer science.*(security|operating system)/i]] },
  { course: "Programming, Data Structures And Algorithms Using Python", source: "Chennai Mathematical Institute, https://nptel.ac.in/courses/106106145", topics: [
    ["Lecture 1: Algorithms and programming: simple gcd", [/(python|computer science).*(algorithm|program|recurs|math)/i]], ["Lecture 1: Assignment statement, basic types - int, float, bool", /python.*(variable|type|assign|float|boolean|statement|expression)/i], ["Lecture 1: More about range()", /python.*(loop|range|for)/i], ["Lecture 1: Mergesort", [/(python|computer science).*(sort|algorithm|recurs)/i]],
    ["Lecture 1: Exception Handling", /python.*exception/i], ["Lecture 1: Backtracking, N queens", null], ["Lecture 1: Abstract datatypes, classes and objects", /python.*(class|object)/i], ["Lecture 1: Memoization and dynamic programming", [/computer science.*algorithm/i]]] },
];

// HELD: ten more courses, picked before their outlines were opened. The answers were written from the books'
// contents pages before the search had run on any of these topics, and the search was frozen first.
// Its first run is the score we report. Outlines: Saylor Academy syllabus pages, learn.saylor.org/mod/page/view.php?id=N.
export const HELD = [
  { course: "Managerial Accounting", source: "BUS105, id=32532", topics: [
    ["Unit 1: Managerial Accounting", /managerial accounting \| (accounting as a tool|building blocks)/i], ["Unit 2: Job Costing", /job order costing/i], ["Unit 3: Process Costing", /\| process costing/i],
    ["Unit 4: Cost Behavior Patterns", /building blocks.*>.*(cost behavior|variable and fixed)/i], ["Unit 5: Cost-Volume-Profit Analysis", /cost-volume-profit analysis/i], ["Unit 6: Using Differential Analysis to Make Decisions", /short-term decision making/i],
    ["Unit 7: Budgets", /\| budgeting/i], ["Unit 8: Variance Analysis", /standard costs and variances/i], ["Unit 9: Performance Evaluation", /(responsibility accounting|balanced scorecard)/i],
    ["Unit 10: Statement of Cash Flows", /statement of cash flows/i], ["Unit 11: Using Managerial Accounting: Trends and Ratios", /(financial statement analysis|ratio|measures of financial health|trend)/i]] },
  { course: "Principles of Finance", source: "BUS202, id=89488", topics: [
    ["Unit 1: Introduction to Finance", /principles of finance.*\| introduction to finance/i], ["Unit 2: Financial Statements and Financial Analysis", /(principles of finance.*(financial statements|measures of financial health)|introduction to financial statements)/i],
    ["Unit 3: Time Value of Money", /time value of money/i], ["Unit 4: Stocks, Bonds, and Financial Markets", /(principles of finance.*(stock|bond|markets)|securities markets)/i], ["Unit 5: Risk, Return, and the CAPM", /principles of finance.*(how to think about investing|capital asset pricing|capm)/i],
    ["Unit 6: Capital Budgeting Techniques", /(how companies think about investing|capital budgeting decisions)/i], ["Unit 7: Corporate Capital Structure", /(how firms raise capital|capital structure)/i], ["Unit 8: Working Capital Management", /working capital/i]] },
  { course: "Business Law", source: "BUS205, id=89920", topics: [
    ["Unit 1: Nature and Sources of Law", /american law, legal reasoning/i], ["Unit 2: Litigation versus Alternative Dispute Resolution", /disputes and dispute settlement/i], ["Unit 3: Torts", /tort system/i], ["Unit 4: Contracts", /\| contract law/i],
    ["Unit 5: Property Law", null], ["Unit 6: Intellectual Property", /intellectual property/i], ["Unit 7: Employment Law", /employment and labor law/i], ["Unit 8: Criminal Law and Business", /criminal liability/i],
    ["Unit 9: Business Organization", /(forms of business ownership|business structure options)/i], ["Unit 10: Business Regulation", /(government regulation|antitrust|unfair trade|securities regulation)/i]] },
  { course: "Organizational Behavior", source: "BUS209, id=86688", topics: [
    ["Unit 1: Organizations in Business", /(management and organizational behavior|organizational structure|organizational environments)/i], ["Unit 2: Managing Individuals, Personalities, and Motivation", /(individual and cultural differences|work motivation)/i],
    ["Unit 3: Managing Groups and Teams", /(group and intergroup|work teams|managing teams)/i], ["Unit 4: Leadership, Influence, and Leveraging Power", /(\| leadership|power and politics)/i],
    ["Unit 5: Conflict Management and Negotiations", /conflict and negotiations/i], ["Unit 6: Organizational Culture, Diversity, and Managing Change", /(corporate culture|diversity in organizations|structure and change)/i]] },
  { course: "Operations Management", source: "BUS300, id=89357", topics: [
    ["Unit 1: Overview of Operations Management", /world-class operations management/i], ["Unit 2: Operations Strategy", [/world-class operations management/i]], ["Unit 3: Product Design and Process Selection", [/(world-class operations management|product development|new product)/i]],
    ["Unit 4: Supply Chain Management (SCM)", /supply chain/i], ["Unit 5: Just-In-Time and Lean Systems", [/(world-class operations|lean|just-in-time)/i]], ["Unit 6: Capacity Planning and Facility Layout", [/world-class operations/i]],
    ["Unit 7: Work Systems Design", [/(job design|world-class operations)/i]], ["Unit 8: Inventory", [/(world-class operations|resource planning|inventory management)/i]], ["Unit 9: Quality Management", /(quality|world-class operations)/i]] },
  { course: "General Chemistry", source: "CHEM101, id=87235", topics: [
    ["Unit 1: Matter and Measurements", /chemistry.*\| essential ideas/i], ["Unit 2: The Atom", /(atoms, molecules, and ions|electronic structure)/i], ["Unit 3: Bonding", /chemistry.*bonding/i], ["Unit 4: Chemical Formulas and Equations", /chemistry.*(composition of substances|stoichiometry|chemical formulas)/i],
    ["Unit 5: States of Matter", /chemistry.*(liquids and solids|\| gases|phases)/i], ["Unit 6: Thermochemistry and Thermodynamics", /chemistry.*(thermochemistry|thermodynamics)/i], ["Unit 7: Acid-Base and Oxidation-Reduction Reactions", /chemistry.*(acid|redox|oxidation|electrochem|classifying chemical reactions)/i], ["Unit 8: Nuclear Chemistry", /nuclear chemistry/i]] },
  { course: "College Algebra", source: "MA120, id=90889", topics: [
    ["Unit 1: Equations and Inequalities", /algebra.*\| equations and inequalities/i], ["Unit 2: Introduction to Functions", /(algebra|precalculus|trigonometry).*\| functions/i], ["Unit 3: Algebraic Operations on Functions", />.*(composition of functions|operations on functions|transformation of functions)/i], ["Unit 4: Linear Functions", /\| linear functions/i],
    ["Unit 5: Polynomial Functions", />.*polynomial/i], ["Unit 6: Rational Functions", />.*rational functions/i], ["Unit 7: Exponential and Logarithmic Functions", /exponential and logarithmic functions/i], ["Unit 8: Exponential and Logarithmic Equations", />.*exponential and logarithmic equations/i],
    ["Unit 9: Systems of Equations and Inequalities", /systems of (linear )?equations/i], ["Unit 10: Introduction to Conic Sections", /(analytic geometry|conic)/i], ["Unit 11: Introduction to Sequences and Series", />.*(sequence|series)/i]] },
  { course: "Introduction to Electromagnetism", source: "PHYS102, id=93129", topics: [
    ["Unit 1: Mechanical Vibrations and Waves in Extended Objects", /physics.*(oscillat|\| waves|mechanical wave)/i], ["Unit 2: Electrostatics", /physics.*(electric charge|electric potential|gauss|capacit)/i], ["Unit 3: Electronic Circuit Theory", /physics.*circuit/i], ["Unit 4: Magnetism", /physics.*\bmagneti(sm|c)/i],
    ["Unit 5: Electromagnetic Induction", /electromagnetic induction/i], ["Unit 6: Electromagnetic Waves", /electromagnetic waves/i], ["Unit 7: Optics", /physics.*(optic|nature of light)/i], ["Unit 8: Special Relativity", /relativity/i]] },
  { course: "Introduction to Political Science", source: "POLSC101, id=20672", topics: [
    ["Unit 1: Foundational Concepts of Politics", /political science \| (what is politics|political behavior)/i], ["Unit 2: Participation and Public Opinion", /(participation and public opinion|politics of public opinion)/i], ["Unit 3: Ideologies", /political ideology/i],
    ["Unit 4: The State", /political science.*(governing regimes|\bstates?\b)/i], ["Unit 5: Political Institutions", /political science.*(legislatures|executives, cabinets|courts and law|governing regimes)/i], ["Unit 6: International Politics", /international (relations|law and international|political economy)/i]] },
  { course: "Introduction to Sociology", source: "SOC101, id=107775", topics: [
    ["Unit 1: What is Sociology?", /sociology 3e \| an introduction to sociology/i], ["Unit 2: Sociological Research", /sociological research/i], ["Unit 3: Culture", /sociology 3e \| culture/i], ["Unit 4: Socialization, Groups, and Social Control", /sociology 3e \| (socialization|groups and organization|deviance)/i],
    ["Unit 5: Social Stratification", /(social stratification|global inequality)/i], ["Unit 6: Sociological Institutions", /sociology 3e \| (relationships, marriage|religion|education|government|work and the economy|health)/i], ["Unit 7: Social Change and Social Issues", /social movements and social change/i]] },
];
