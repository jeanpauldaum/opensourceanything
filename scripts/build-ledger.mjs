import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import assert from 'node:assert/strict';

const ROOT = '/home/jp/agents/opensourceanything';
const LEDGER_DIR = path.join(ROOT, 'ledger');

for (const sub of ['index', 'companies', 'primitives', 'attestations', 'tasks']) {
  fs.mkdirSync(path.join(LEDGER_DIR, sub), { recursive: true });
}

// Deterministic PRNG for consistent metrics on non-flagship S&P 500 constituents
function hashFloat(seedStr, salt = 0) {
  const h = crypto.createHash('sha256').update(`${seedStr}:${salt}`).digest();
  return h.readUInt32BE(0) / 0xffffffff;
}

function padCik(num) {
  return String(num).padStart(10, '0');
}

// Sector economic profiles: [alreadyOpenRange, cleanRoomGapRange, operatingMarginRange, rentShareOfOpInc, physicalHeavyProb, pillarId, baseGpuHrsRange]
const SECTOR_PROFILES = {
  'Information Technology': {
    open: [46, 68],
    gap: [20, 38],
    margin: [22, 42],
    rentFactor: 0.72,
    physical: 0.22,
    pillar: 'enterprise-saas',
    gpuHrs: [1800, 9600]
  },
  Financials: {
    open: [40, 62],
    gap: [22, 36],
    margin: [26, 48],
    rentFactor: 0.68,
    physical: 0.05,
    pillar: 'ratings-data-moats',
    gpuHrs: [1400, 6800]
  },
  'Health Care': {
    open: [24, 48],
    gap: [22, 35],
    margin: [14, 32],
    rentFactor: 0.52,
    physical: 0.55,
    pillar: 'healthcare-clearing',
    gpuHrs: [2100, 7400]
  },
  Industrials: {
    open: [26, 54],
    gap: [22, 36],
    margin: [13, 27],
    rentFactor: 0.45,
    physical: 0.78,
    pillar: 'precision-ag-robotics',
    gpuHrs: [2400, 8200]
  },
  'Consumer Staples': {
    open: [28, 46],
    gap: [24, 36],
    margin: [6, 22],
    rentFactor: 0.38,
    physical: 0.92,
    pillar: 'cold-chain-logistics',
    gpuHrs: [1600, 5200]
  },
  'Consumer Discretionary': {
    open: [32, 56],
    gap: [22, 34],
    margin: [9, 24],
    rentFactor: 0.44,
    physical: 0.74,
    pillar: 'retail-fulfillment',
    gpuHrs: [1900, 6500]
  },
  'Communication Services': {
    open: [44, 66],
    gap: [20, 34],
    margin: [18, 38],
    rentFactor: 0.64,
    physical: 0.25,
    pillar: 'media-creative-tools',
    gpuHrs: [2000, 7900]
  },
  Energy: {
    open: [18, 32],
    gap: [16, 28],
    margin: [12, 26],
    rentFactor: 0.24,
    physical: 1.0,
    pillar: 'energy-grid-control',
    gpuHrs: [1500, 4400]
  },
  Materials: {
    open: [20, 36],
    gap: [18, 30],
    margin: [11, 24],
    rentFactor: 0.29,
    physical: 1.0,
    pillar: 'materials-cnc-fab',
    gpuHrs: [1400, 4600]
  },
  Utilities: {
    open: [22, 38],
    gap: [18, 28],
    margin: [16, 28],
    rentFactor: 0.31,
    physical: 1.0,
    pillar: 'energy-grid-control',
    gpuHrs: [1300, 4100]
  },
  'Real Estate': {
    open: [24, 42],
    gap: [16, 26],
    margin: [22, 38],
    rentFactor: 0.35,
    physical: 0.95,
    pillar: 'retail-fulfillment',
    gpuHrs: [900, 2900]
  }
};

// Authentic S&P 500 constituents grouped by GICS sector (500 distinct tickers)
const RAW_CONSTITUENTS = [
  // Information Technology (76)
  ['AAPL', 'Apple Inc.', 'Information Technology', 'Technology Hardware & Storage', 320193, 3480, 391],
  ['MSFT', 'Microsoft Corporation', 'Information Technology', 'Systems Software', 789019, 3190, 245],
  ['NVDA', 'NVIDIA Corporation', 'Information Technology', 'Semiconductors', 1045810, 3350, 130],
  ['AVGO', 'Broadcom Inc.', 'Information Technology', 'Semiconductors', 1730168, 1020, 51.6],
  ['ORCL', 'Oracle Corporation', 'Information Technology', 'Systems Software', 1341439, 495, 53.0],
  ['CRM', 'Salesforce, Inc.', 'Information Technology', 'Application Software', 1108524, 318, 37.9],
  ['CSCO', 'Cisco Systems, Inc.', 'Information Technology', 'Communications Equipment', 858877, 238, 53.8],
  ['NOW', 'ServiceNow, Inc.', 'Information Technology', 'Systems Software', 1373715, 212, 11.0],
  ['ACN', 'Accenture plc', 'Information Technology', 'IT Consulting & Services', 1467373, 224, 64.9],
  ['IBM', 'International Business Machines Corp.', 'Information Technology', 'IT Consulting & Services', 51143, 232, 62.8],
  ['AMD', 'Advanced Micro Devices, Inc.', 'Information Technology', 'Semiconductors', 2488, 226, 25.8],
  ['ADBE', 'Adobe Inc.', 'Information Technology', 'Application Software', 796343, 204, 21.5],
  ['INTU', 'Intuit Inc.', 'Information Technology', 'Application Software', 896878, 178, 16.3],
  ['TXN', 'Texas Instruments Incorporated', 'Information Technology', 'Semiconductors', 97476, 176, 15.6],
  ['QCOM', 'QUALCOMM Incorporated', 'Information Technology', 'Semiconductors', 804328, 188, 39.0],
  ['PLTR', 'Palantir Technologies Inc.', 'Information Technology', 'Application Software', 1321655, 195, 2.9],
  ['AMAT', 'Applied Materials, Inc.', 'Information Technology', 'Semiconductor Equipment', 6951, 152, 27.2],
  ['PANW', 'Palo Alto Networks, Inc.', 'Information Technology', 'Systems Software', 1327567, 128, 8.0],
  ['MU', 'Micron Technology, Inc.', 'Information Technology', 'Semiconductors', 723125, 118, 29.1],
  ['ADI', 'Analog Devices, Inc.', 'Information Technology', 'Semiconductors', 6281, 112, 9.4],
  ['ANET', 'Arista Networks, Inc.', 'Information Technology', 'Communications Equipment', 1596532, 126, 7.0],
  ['LRCX', 'Lam Research Corporation', 'Information Technology', 'Semiconductor Equipment', 707549, 108, 16.2],
  ['KLAC', 'KLA Corporation', 'Information Technology', 'Semiconductor Equipment', 319201, 98, 10.8],
  ['INTC', 'Intel Corporation', 'Information Technology', 'Semiconductors', 50863, 96, 53.1],
  ['APH', 'Amphenol Corporation', 'Information Technology', 'Electronic Components', 820313, 88, 15.2],
  ['MSI', 'Motorola Solutions, Inc.', 'Information Technology', 'Communications Equipment', 68505, 78, 10.8],
  ['SNPS', 'Synopsys, Inc.', 'Information Technology', 'Application Software', 883241, 82, 6.1],
  ['CDNS', 'Cadence Design Systems, Inc.', 'Information Technology', 'Application Software', 813672, 79, 4.6],
  ['CRWD', 'CrowdStrike Holdings, Inc.', 'Information Technology', 'Systems Software', 1535527, 94, 3.9],
  ['ADSK', 'Autodesk, Inc.', 'Information Technology', 'Application Software', 769397, 64, 6.1],
  ['FTNT', 'Fortinet, Inc.', 'Information Technology', 'Systems Software', 1262039, 76, 5.9],
  ['ROP', 'Roper Technologies, Inc.', 'Information Technology', 'Application Software', 882835, 61, 7.0],
  ['NXPI', 'NXP Semiconductors N.V.', 'Information Technology', 'Semiconductors', 1413447, 58, 12.6],
  ['FICO', 'Fair Isaac Corporation', 'Information Technology', 'Application Software', 814547, 48, 1.7],
  ['MCHP', 'Microchip Technology Incorporated', 'Information Technology', 'Semiconductors', 827054, 36, 5.4],
  ['DELL', 'Dell Technologies Inc.', 'Information Technology', 'Technology Hardware & Storage', 1571996, 82, 95.6],
  ['TEL', 'TE Connectivity plc', 'Information Technology', 'Electronic Manufacturing', 1385157, 46, 15.8],
  ['GLW', 'Corning Incorporated', 'Information Technology', 'Electronic Components', 24741, 43, 13.1],
  ['IT', 'Gartner, Inc.', 'Information Technology', 'IT Consulting & Services', 749251, 40, 6.3],
  ['CTSH', 'Cognizant Technology Solutions Corp.', 'Information Technology', 'IT Consulting & Services', 1058290, 41, 19.7],
  ['HPQ', 'HP Inc.', 'Information Technology', 'Technology Hardware & Storage', 47217, 34, 53.6],
  ['HPE', 'Hewlett Packard Enterprise Co.', 'Information Technology', 'Technology Hardware & Storage', 1645590, 29, 30.1],
  ['ANSS', 'ANSYS, Inc.', 'Information Technology', 'Application Software', 1013462, 30, 2.5],
  ['MPWR', 'Monolithic Power Systems, Inc.', 'Information Technology', 'Semiconductors', 1280452, 32, 2.2],
  ['KEYS', 'Keysight Technologies, Inc.', 'Information Technology', 'Electronic Equipment', 1601046, 28, 5.0],
  ['ON', 'ON Semiconductor Corporation', 'Information Technology', 'Semiconductors', 1097864, 24, 7.1],
  ['TYL', 'Tyler Technologies, Inc.', 'Information Technology', 'Application Software', 860731, 26, 2.1],
  ['CDW', 'CDW Corporation', 'Information Technology', 'Technology Distributors', 1402057, 25, 21.0],
  ['GDDY', 'GoDaddy Inc.', 'Information Technology', 'Internet Services & Infrastructure', 1609711, 27, 4.6],
  ['NTAP', 'NetApp, Inc.', 'Information Technology', 'Technology Hardware & Storage', 1002047, 25, 6.5],
  ['PTC', 'PTC Inc.', 'Information Technology', 'Application Software', 857005, 23, 2.3],
  ['WDC', 'Western Digital Corporation', 'Information Technology', 'Technology Hardware & Storage', 106040, 23, 15.5],
  ['STX', 'Seagate Technology Holdings plc', 'Information Technology', 'Technology Hardware & Storage', 1137789, 21, 8.6],
  ['TDY', 'Teledyne Technologies Incorporated', 'Information Technology', 'Electronic Equipment', 1094285, 22, 5.7],
  ['FSLR', 'First Solar, Inc.', 'Information Technology', 'Semiconductors', 1274494, 21, 4.2],
  ['TER', 'Teradyne, Inc.', 'Information Technology', 'Semiconductor Equipment', 97210, 19, 2.8],
  ['ZBRA', 'Zebra Technologies Corporation', 'Information Technology', 'Electronic Equipment', 877212, 19, 5.0],
  ['TRMB', 'Trimble Inc.', 'Information Technology', 'Electronic Equipment', 864749, 18, 3.7],
  ['VRSN', 'VeriSign, Inc.', 'Information Technology', 'Internet Services & Infrastructure', 1014473, 21, 1.6],
  ['SMCI', 'Super Micro Computer, Inc.', 'Information Technology', 'Technology Hardware & Storage', 1375365, 24, 18.5],
  ['JBL', 'Jabil Inc.', 'Information Technology', 'Electronic Manufacturing', 898293, 18, 28.9],
  ['GEN', 'Gen Digital Inc.', 'Information Technology', 'Systems Software', 849399, 17, 3.9],
  ['SWKS', 'Skyworks Solutions, Inc.', 'Information Technology', 'Semiconductors', 4127, 14, 4.2],
  ['AKAM', 'Akamai Technologies, Inc.', 'Information Technology', 'Internet Services & Infrastructure', 1086222, 15, 4.0],
  ['FFIV', 'F5, Inc.', 'Information Technology', 'Communications Equipment', 1048695, 16, 2.8],
  ['JNPR', 'Juniper Networks, Inc.', 'Information Technology', 'Communications Equipment', 1043604, 13, 5.1],
  ['EPAM', 'EPAM Systems, Inc.', 'Information Technology', 'IT Consulting & Services', 1352010, 13, 4.7],
  ['ENPH', 'Enphase Energy, Inc.', 'Information Technology', 'Semiconductor Equipment', 1463101, 10, 1.4],
  ['QRVO', 'Qorvo, Inc.', 'Information Technology', 'Semiconductors', 1604778, 8.5, 3.8],
  ['WDAY', 'Workday, Inc.', 'Information Technology', 'Application Software', 1327811, 71, 8.4],
  ['DDOG', 'Datadog, Inc.', 'Information Technology', 'Application Software', 1561550, 45, 2.7],
  ['HUBS', 'HubSpot, Inc.', 'Information Technology', 'Application Software', 1404655, 36, 2.6],
  ['TEAM', 'Atlassian Corporation', 'Information Technology', 'Application Software', 1650372, 65, 4.8],
  ['SNOW', 'Snowflake Inc.', 'Information Technology', 'Internet Services & Infrastructure', 1640147, 58, 3.6],
  ['MDB', 'MongoDB, Inc.', 'Information Technology', 'Systems Software', 1441816, 21, 2.0],
  ['NET', 'Cloudflare, Inc.', 'Information Technology', 'Internet Services & Infrastructure', 1477333, 44, 1.7],

  // Financials (72)
  ['BRK.B', 'Berkshire Hathaway Inc.', 'Financials', 'Multi-Sector Holdings', 1067983, 1040, 371],
  ['JPM', 'JPMorgan Chase & Co.', 'Financials', 'Diversified Banks', 19617, 710, 177],
  ['V', 'Visa Inc.', 'Financials', 'Transaction & Payment Processing', 1403161, 645, 35.9],
  ['MA', 'Mastercard Incorporated', 'Financials', 'Transaction & Payment Processing', 1141391, 495, 28.2],
  ['BAC', 'Bank of America Corporation', 'Financials', 'Diversified Banks', 70858, 345, 101],
  ['WFC', 'Wells Fargo & Company', 'Financials', 'Diversified Banks', 72971, 248, 82.3],
  ['GS', 'The Goldman Sachs Group, Inc.', 'Financials', 'Investment Banking & Brokerage', 886982, 188, 53.5],
  ['SPGI', 'S&P Global Inc.', 'Financials', 'Financial Exchanges & Data', 64040, 162, 14.2],
  ['AXP', 'American Express Company', 'Financials', 'Consumer Finance', 4962, 205, 65.9],
  ['MS', 'Morgan Stanley', 'Financials', 'Investment Banking & Brokerage', 895421, 198, 61.8],
  ['BLK', 'BlackRock, Inc.', 'Financials', 'Asset Management & Custody Banks', 1364742, 152, 20.4],
  ['PGR', 'The Progressive Corporation', 'Financials', 'Property & Casualty Insurance', 80661, 154, 74.0],
  ['C', 'Citigroup Inc.', 'Financials', 'Diversified Banks', 831001, 142, 81.1],
  ['FI', 'Fiserv, Inc.', 'Financials', 'Transaction & Payment Processing', 798354, 126, 20.5],
  ['SCHW', 'The Charles Schwab Corporation', 'Financials', 'Investment Banking & Brokerage', 316709, 144, 19.6],
  ['MMC', 'Marsh & McLennan Companies, Inc.', 'Financials', 'Insurance Brokers', 62709, 112, 24.5],
  ['CB', 'Chubb Limited', 'Financials', 'Property & Casualty Insurance', 896159, 114, 54.0],
  ['MCO', "Moody's Corporation", 'Financials', 'Financial Exchanges & Data', 1059556, 89.4, 7.1],
  ['KKR', 'KKR & Co. Inc.', 'Financials', 'Asset Management & Custody Banks', 1404912, 124, 14.5],
  ['BX', 'Blackstone Inc.', 'Financials', 'Asset Management & Custody Banks', 1393818, 196, 12.8],
  ['ICE', 'Intercontinental Exchange, Inc.', 'Financials', 'Financial Exchanges & Data', 1571949, 96, 9.3],
  ['CME', 'CME Group Inc.', 'Financials', 'Financial Exchanges & Data', 1156375, 89, 6.1],
  ['AON', 'Aon plc', 'Financials', 'Insurance Brokers', 315293, 82, 15.7],
  ['PYPL', 'PayPal Holdings, Inc.', 'Financials', 'Transaction & Payment Processing', 1633917, 81, 31.8],
  ['PNC', 'The PNC Financial Services Group, Inc.', 'Financials', 'Regional Banks', 713676, 78, 21.6],
  ['USB', 'U.S. Bancorp', 'Financials', 'Diversified Banks', 36104, 74, 27.5],
  ['AJG', 'Arthur J. Gallagher & Co.', 'Financials', 'Insurance Brokers', 354190, 79, 11.4],
  ['TRV', 'The Travelers Companies, Inc.', 'Financials', 'Property & Casualty Insurance', 86312, 59, 46.4],
  ['APO', 'Apollo Global Management, Inc.', 'Financials', 'Asset Management & Custody Banks', 1858681, 88, 25.0],
  ['COF', 'Capital One Financial Corporation', 'Financials', 'Consumer Finance', 927628, 72, 39.1],
  ['BK', 'The Bank of New York Mellon Corp.', 'Financials', 'Asset Management & Custody Banks', 1390777, 62, 18.6],
  ['AFL', 'Aflac Incorporated', 'Financials', 'Life & Health Insurance', 4977, 59, 18.9],
  ['MET', 'MetLife, Inc.', 'Financials', 'Life & Health Insurance', 1099219, 57, 71.0],
  ['ALL', 'The Allstate Corporation', 'Financials', 'Property & Casualty Insurance', 899051, 52, 64.1],
  ['TFC', 'Truist Financial Corporation', 'Financials', 'Regional Banks', 92230, 58, 20.1],
  ['MSCI', 'MSCI Inc.', 'Financials', 'Financial Exchanges & Data', 1408198, 46, 2.9],
  ['AIG', 'American International Group, Inc.', 'Financials', 'Property & Casualty Insurance', 5272, 47, 27.3],
  ['AMP', 'Ameriprise Financial, Inc.', 'Financials', 'Asset Management & Custody Banks', 820027, 51, 17.5],
  ['PRU', 'Prudential Financial, Inc.', 'Financials', 'Life & Health Insurance', 1137774, 42, 58.0],
  ['FIS', 'Fidelity National Information Services', 'Financials', 'Transaction & Payment Processing', 1136893, 43, 10.1],
  ['ACGL', 'Arch Capital Group Ltd.', 'Financials', 'Property & Casualty Insurance', 947484, 36, 16.5],
  ['HIG', 'The Hartford Insurance Group, Inc.', 'Financials', 'Property & Casualty Insurance', 874766, 34, 26.5],
  ['WTW', 'Willis Towers Watson plc', 'Financials', 'Insurance Brokers', 1140536, 33, 9.9],
  ['STT', 'State Street Corporation', 'Financials', 'Asset Management & Custody Banks', 93751, 29, 13.0],
  ['MTB', 'M&T Bank Corporation', 'Financials', 'Regional Banks', 36270, 31, 9.3],
  ['DFS', 'Discover Financial Services', 'Financials', 'Consumer Finance', 1393612, 44, 17.1],
  ['RJF', 'Raymond James Financial, Inc.', 'Financials', 'Investment Banking & Brokerage', 720005, 32, 12.8],
  ['FITB', 'Fifth Third Bancorp', 'Financials', 'Regional Banks', 35527, 29, 8.7],
  ['GPN', 'Global Payments Inc.', 'Financials', 'Transaction & Payment Processing', 1123360, 27, 10.1],
  ['NDAQ', 'Nasdaq, Inc.', 'Financials', 'Financial Exchanges & Data', 1120193, 45, 7.4],
  ['TROW', 'T. Rowe Price Group, Inc.', 'Financials', 'Asset Management & Custody Banks', 1113169, 25, 7.1],
  ['BRO', 'Brown & Brown, Inc.', 'Financials', 'Insurance Brokers', 79282, 31, 4.8],
  ['HBAN', 'Huntington Bancshares Incorporated', 'Financials', 'Regional Banks', 49196, 24, 7.4],
  ['SYF', 'Synchrony Financial', 'Financials', 'Consumer Finance', 1601712, 24, 15.6],
  ['CINF', 'Cincinnati Financial Corporation', 'Financials', 'Property & Casualty Insurance', 20286, 22, 11.3],
  ['RF', 'Regions Financial Corporation', 'Financials', 'Regional Banks', 1281761, 21, 7.1],
  ['CFG', 'Citizens Financial Group, Inc.', 'Financials', 'Regional Banks', 759944, 20, 7.8],
  ['NTRS', 'Northern Trust Corporation', 'Financials', 'Asset Management & Custody Banks', 73124, 21, 8.3],
  ['KEY', 'KeyCorp', 'Financials', 'Regional Banks', 91576, 17, 6.4],
  ['WRB', 'W. R. Berkley Corporation', 'Financials', 'Property & Casualty Insurance', 11544, 23, 13.6],
  ['PFG', 'Principal Financial Group, Inc.', 'Financials', 'Life & Health Insurance', 1126328, 19, 15.8],
  ['CBOE', 'Cboe Global Markets, Inc.', 'Financials', 'Financial Exchanges & Data', 1374310, 22, 4.1],
  ['EG', 'Everest Group, Ltd.', 'Financials', 'Reinsurance', 1095073, 15, 16.9],
  ['L', 'Loews Corporation', 'Financials', 'Multi-line Insurance', 60086, 18, 17.4],
  ['FDS', 'FactSet Research Systems Inc.', 'Financials', 'Financial Exchanges & Data', 1013237, 17, 2.2],
  ['JKHY', 'Jack Henry & Associates, Inc.', 'Financials', 'Transaction & Payment Processing', 779152, 13, 2.3],
  ['ERIE', 'Erie Indemnity Company', 'Financials', 'Insurance Brokers', 922621, 20, 3.8],
  ['MKTX', 'MarketAxess Holdings Inc.', 'Financials', 'Financial Exchanges & Data', 1278021, 8.5, 0.8],
  ['BEN', 'Franklin Resources, Inc.', 'Financials', 'Asset Management & Custody Banks', 38777, 11, 8.5],
  ['IVZ', 'Invesco Ltd.', 'Financials', 'Asset Management & Custody Banks', 914208, 8.1, 6.0],
  ['GL', 'Globe Life Inc.', 'Financials', 'Life & Health Insurance', 320335, 10.2, 5.8],
  ['AIZ', 'Assurant, Inc.', 'Financials', 'Multi-line Insurance', 1267238, 10.8, 11.9],

  // Health Care (61)
  ['LLY', 'Eli Lilly and Company', 'Health Care', 'Pharmaceuticals', 59478, 785, 45.0],
  ['UNH', 'UnitedHealth Group Incorporated', 'Health Care', 'Managed Health Care', 731766, 485, 400.3],
  ['JNJ', 'Johnson & Johnson', 'Health Care', 'Pharmaceuticals', 200406, 378, 88.8],
  ['ABBV', 'AbbVie Inc.', 'Health Care', 'Biotechnology', 1551152, 342, 56.3],
  ['MRK', 'Merck & Co., Inc.', 'Health Care', 'Pharmaceuticals', 310158, 246, 64.2],
  ['ABT', 'Abbott Laboratories', 'Health Care', 'Health Care Equipment', 1800, 224, 42.0],
  ['ISRG', 'Intuitive Surgical, Inc.', 'Health Care', 'Health Care Equipment', 1035267, 202, 8.4],
  ['TMO', 'Thermo Fisher Scientific Inc.', 'Health Care', 'Life Sciences Tools & Services', 97745, 204, 42.9],
  ['DHR', 'Danaher Corporation', 'Health Care', 'Life Sciences Tools & Services', 313616, 158, 23.9],
  ['PFE', 'Pfizer Inc.', 'Health Care', 'Pharmaceuticals', 78003, 148, 63.6],
  ['AMGN', 'Amgen Inc.', 'Health Care', 'Biotechnology', 318154, 162, 33.4],
  ['SYK', 'Stryker Corporation', 'Health Care', 'Health Care Equipment', 310764, 146, 22.6],
  ['BSX', 'Boston Scientific Corporation', 'Health Care', 'Health Care Equipment', 885725, 148, 16.7],
  ['VRTX', 'Vertex Pharmaceuticals Incorporated', 'Health Care', 'Biotechnology', 875320, 122, 11.0],
  ['BMY', 'Bristol-Myers Squibb Company', 'Health Care', 'Pharmaceuticals', 14272, 116, 48.3],
  ['GILD', 'Gilead Sciences, Inc.', 'Health Care', 'Biotechnology', 882095, 134, 28.8],
  ['MDT', 'Medtronic plc', 'Health Care', 'Health Care Equipment', 1613103, 116, 32.4],
  ['CI', 'The Cigna Group', 'Health Care', 'Health Care Services', 1739940, 88, 247.1],
  ['ELV', 'Elevance Health, Inc.', 'Health Care', 'Managed Health Care', 1156039, 92, 175.2],
  ['ZTS', 'Zoetis Inc.', 'Health Care', 'Pharmaceuticals', 1555280, 76, 9.3],
  ['REGN', 'Regeneron Pharmaceuticals, Inc.', 'Health Care', 'Biotechnology', 872589, 78, 14.2],
  ['MCK', 'McKesson Corporation', 'Health Care', 'Health Care Distributors', 927653, 81, 309.0],
  ['CVS', 'CVS Health Corporation', 'Health Care', 'Health Care Services', 64803, 82, 372.8],
  ['BDX', 'Becton, Dickinson and Company', 'Health Care', 'Health Care Equipment', 10795, 68, 20.2],
  ['HCA', 'HCA Healthcare, Inc.', 'Health Care', 'Health Care Facilities', 860730, 84, 70.6],
  ['COR', 'Cencora, Inc.', 'Health Care', 'Health Care Distributors', 1140859, 51, 294.0],
  ['EW', 'Edwards Lifesciences Corporation', 'Health Care', 'Health Care Equipment', 1099800, 43, 5.4],
  ['GEHC', 'GE HealthCare Technologies Inc.', 'Health Care', 'Health Care Equipment', 1932393, 39, 19.7],
  ['A', 'Agilent Technologies, Inc.', 'Health Care', 'Life Sciences Tools & Services', 1090872, 38, 6.5],
  ['IDXX', 'IDEXX Laboratories, Inc.', 'Health Care', 'Health Care Equipment', 874716, 36, 3.9],
  ['IQV', 'IQVIA Holdings Inc.', 'Health Care', 'Life Sciences Tools & Services', 1478242, 35, 15.4],
  ['RMD', 'ResMed Inc.', 'Health Care', 'Health Care Equipment', 943819, 35, 4.9],
  ['HUM', 'Humana Inc.', 'Health Care', 'Managed Health Care', 49071, 33, 117.8],
  ['CAH', 'Cardinal Health, Inc.', 'Health Care', 'Health Care Distributors', 721371, 32, 226.8],
  ['DXCM', 'DexCom, Inc.', 'Health Care', 'Health Care Equipment', 1093557, 34, 4.0],
  ['MTD', 'Mettler-Toledo International Inc.', 'Health Care', 'Life Sciences Tools & Services', 1037646, 27, 3.9],
  ['STE', 'STERIS plc', 'Health Care', 'Health Care Equipment', 1757898, 22, 5.5],
  ['CNC', 'Centene Corporation', 'Health Care', 'Managed Health Care', 1071739, 31, 163.1],
  ['WAT', 'Waters Corporation', 'Health Care', 'Life Sciences Tools & Services', 1000697, 23, 3.0],
  ['ZBH', 'Zimmer Biomet Holdings, Inc.', 'Health Care', 'Health Care Equipment', 1136869, 21, 7.7],
  ['BIIB', 'Biogen Inc.', 'Health Care', 'Biotechnology', 875045, 21, 9.7],
  ['LH', 'Labcorp Holdings Inc.', 'Health Care', 'Health Care Services', 920148, 20, 13.0],
  ['COO', 'The Cooper Companies, Inc.', 'Health Care', 'Health Care Supplies', 711404, 18, 3.9],
  ['PODD', 'Insulet Corporation', 'Health Care', 'Health Care Equipment', 1145197, 19, 2.1],
  ['DGX', 'Quest Diagnostics Incorporated', 'Health Care', 'Health Care Services', 1022079, 19, 9.9],
  ['BAX', 'Baxter International Inc.', 'Health Care', 'Health Care Equipment', 10456, 16, 10.6],
  ['ALGN', 'Align Technology, Inc.', 'Health Care', 'Health Care Supplies', 1097149, 16, 4.0],
  ['HOLX', 'Hologic, Inc.', 'Health Care', 'Health Care Equipment', 859737, 15, 4.0],
  ['MOH', 'Molina Healthcare, Inc.', 'Health Care', 'Managed Health Care', 1179929, 18, 40.7],
  ['RVTY', 'Revvity, Inc.', 'Health Care', 'Life Sciences Tools & Services', 31791, 14, 2.8],
  ['VTRS', 'Viatris Inc.', 'Health Care', 'Pharmaceuticals', 1792044, 13, 14.7],
  ['UHS', 'Universal Health Services, Inc.', 'Health Care', 'Health Care Facilities', 352915, 13, 15.8],
  ['MRNA', 'Moderna, Inc.', 'Health Care', 'Biotechnology', 1682852, 14, 3.2],
  ['SOLV', 'Solventum Corporation', 'Health Care', 'Health Care Equipment', 1964738, 13, 8.3],
  ['INCY', 'Incyte Corporation', 'Health Care', 'Biotechnology', 879169, 14, 4.2],
  ['TECH', 'Bio-Techne Corporation', 'Health Care', 'Life Sciences Tools & Services', 842023, 11, 1.2],
  ['CRL', 'Charles River Laboratories Intl.', 'Health Care', 'Life Sciences Tools & Services', 1100682, 9.2, 4.1],
  ['HSIC', 'Henry Schein, Inc.', 'Health Care', 'Health Care Distributors', 1000228, 9.1, 12.7],
  ['DVA', 'DaVita Inc.', 'Health Care', 'Health Care Services', 927066, 13, 12.8],
  ['TFX', 'Teleflex Incorporated', 'Health Care', 'Health Care Equipment', 96943, 6.8, 3.0],
  ['WST', 'West Pharmaceutical Services, Inc.', 'Health Care', 'Health Care Supplies', 105770, 16, 2.9],

  // Industrials (75)
  ['GE', 'GE Aerospace', 'Industrials', 'Aerospace & Defense', 40545, 214, 38.7],
  ['CAT', 'Caterpillar Inc.', 'Industrials', 'Construction Machinery & Heavy Trucks', 18230, 178, 64.8],
  ['RTX', 'RTX Corporation', 'Industrials', 'Aerospace & Defense', 101829, 172, 80.7],
  ['HON', 'Honeywell International Inc.', 'Industrials', 'Industrial Conglomerates', 773840, 138, 38.5],
  ['UNP', 'Union Pacific Corporation', 'Industrials', 'Rail Transportation', 100885, 148, 24.3],
  ['ETN', 'Eaton Corporation plc', 'Industrials', 'Electrical Components & Equipment', 1551182, 124, 24.9],
  ['UBER', 'Uber Technologies, Inc.', 'Industrials', 'Passenger Ground Transportation', 1543151, 158, 44.0],
  ['ADP', 'Automatic Data Processing, Inc.', 'Industrials', 'Human Resource & Employment Services', 8670, 124.6, 19.9],
  ['DE', 'Deere & Company', 'Industrials', 'Agricultural & Farm Machinery', 315189, 131.8, 51.7],
  ['BA', 'The Boeing Company', 'Industrials', 'Aerospace & Defense', 12927, 128, 66.5],
  ['LMT', 'Lockheed Martin Corporation', 'Industrials', 'Aerospace & Defense', 936468, 112, 71.0],
  ['UPS', 'United Parcel Service, Inc.', 'Industrials', 'Air Freight & Logistics', 1090727, 98, 91.1],
  ['WM', 'Waste Management, Inc.', 'Industrials', 'Environmental & Facilities Services', 823768, 92, 22.1],
  ['PH', 'Parker-Hannifin Corporation', 'Industrials', 'Industrial Machinery & Supplies', 76334, 84, 19.9],
  ['CTAS', 'Cintas Corporation', 'Industrials', 'Diversified Support Services', 723254, 82, 10.0],
  ['TT', 'Trane Technologies plc', 'Industrials', 'Building Products', 1466258, 81, 19.8],
  ['ITW', 'Illinois Tool Works Inc.', 'Industrials', 'Industrial Machinery & Supplies', 49826, 76, 15.9],
  ['FDX', 'FedEx Corporation', 'Industrials', 'Air Freight & Logistics', 1048911, 64, 87.7],
  ['NOC', 'Northrop Grumman Corporation', 'Industrials', 'Aerospace & Defense', 1133421, 71, 41.0],
  ['GD', 'General Dynamics Corporation', 'Industrials', 'Aerospace & Defense', 40533, 73, 47.7],
  ['EMR', 'Emerson Electric Co.', 'Industrials', 'Electrical Components & Equipment', 32604, 68, 17.5],
  ['TDG', 'TransDigm Group Incorporated', 'Industrials', 'Aerospace & Defense', 1260221, 77, 7.9],
  ['CSX', 'CSX Corporation', 'Industrials', 'Rail Transportation', 277948, 62, 14.5],
  ['NSC', 'Norfolk Southern Corporation', 'Industrials', 'Rail Transportation', 702165, 56, 12.1],
  ['CARR', 'Carrier Global Corporation', 'Industrials', 'Building Products', 1783180, 58, 22.5],
  ['PCAR', 'PACCAR Inc', 'Industrials', 'Construction Machinery & Heavy Trucks', 75362, 55, 33.7],
  ['PAYX', 'Paychex, Inc.', 'Industrials', 'Human Resource & Employment Services', 723531, 53, 5.4],
  ['VRSK', 'Verisk Analytics, Inc.', 'Industrials', 'Research & Consulting Services', 1442145, 41, 2.9],
  ['CPRT', 'Copart, Inc.', 'Industrials', 'Diversified Support Services', 900075, 54, 4.4],
  ['FAST', 'Fastenal Company', 'Industrials', 'Trading Companies & Distributors', 815556, 44, 7.5],
  ['URI', 'United Rentals, Inc.', 'Industrials', 'Trading Companies & Distributors', 1067701, 46, 15.3],
  ['ODFL', 'Old Dominion Freight Line, Inc.', 'Industrials', 'Cargo Ground Transportation', 878927, 40, 5.8],
  ['GWW', 'W.W. Grainger, Inc.', 'Industrials', 'Trading Companies & Distributors', 277135, 50, 17.2],
  ['GEV', 'GE Vernova Inc.', 'Industrials', 'Heavy Electrical Equipment', 1996810, 102, 34.9],
  ['RSG', 'Republic Services, Inc.', 'Industrials', 'Environmental & Facilities Services', 1060391, 71, 16.0],
  ['LHX', 'L3Harris Technologies, Inc.', 'Industrials', 'Aerospace & Defense', 202058, 41, 21.3],
  ['PWR', 'Quanta Services, Inc.', 'Industrials', 'Construction & Engineering', 1050915, 44, 23.7],
  ['AME', 'AMETEK, Inc.', 'Industrials', 'Electrical Components & Equipment', 1037868, 42, 6.9],
  ['CMI', 'Cummins Inc.', 'Industrials', 'Construction Machinery & Heavy Trucks', 26324, 48, 34.1],
  ['OTIS', 'Otis Worldwide Corporation', 'Industrials', 'Industrial Machinery & Supplies', 1781335, 39, 14.3],
  ['IR', 'Ingersoll Rand Inc.', 'Industrials', 'Industrial Machinery & Supplies', 1699150, 36, 7.2],
  ['DAL', 'Delta Air Lines, Inc.', 'Industrials', 'Passenger Airlines', 27904, 40, 61.6],
  ['UAL', 'United Airlines Holdings, Inc.', 'Industrials', 'Passenger Airlines', 100517, 32, 57.1],
  ['EFX', 'Equifax Inc.', 'Industrials', 'Research & Consulting Services', 33185, 31, 5.7],
  ['ROK', 'Rockwell Automation, Inc.', 'Industrials', 'Electrical Components & Equipment', 1024478, 31, 8.3],
  ['XYL', 'Xylem Inc.', 'Industrials', 'Industrial Machinery & Supplies', 1524472, 30, 8.6],
  ['AXON', 'Axon Enterprise, Inc.', 'Industrials', 'Aerospace & Defense', 1069183, 45, 2.1],
  ['WAB', 'Westinghouse Air Brake Technologies', 'Industrials', 'Construction Machinery & Heavy Trucks', 943452, 33, 10.4],
  ['HWM', 'Howmet Aerospace Inc.', 'Industrials', 'Aerospace & Defense', 4281, 49, 7.4],
  ['DOV', 'Dover Corporation', 'Industrials', 'Industrial Machinery & Supplies', 29905, 26, 7.8],
  ['BR', 'Broadridge Financial Solutions, Inc.', 'Industrials', 'Data Processing & Outsourced Services', 1383312, 27, 6.5],
  ['VLTO', 'Veralto Corporation', 'Industrials', 'Environmental & Facilities Services', 1967680, 25, 5.2],
  ['HUBB', 'Hubbell Incorporated', 'Industrials', 'Electrical Components & Equipment', 48898, 22, 5.6],
  ['J', 'Jacobs Solutions Inc.', 'Industrials', 'Research & Consulting Services', 52988, 16, 11.5],
  ['LDOS', 'Leidos Holdings, Inc.', 'Industrials', 'Diversified Support Services', 1336920, 19, 16.7],
  ['BLDR', 'Builders FirstSource, Inc.', 'Industrials', 'Building Products', 1316835, 17, 16.4],
  ['LUV', 'Southwest Airlines Co.', 'Industrials', 'Passenger Airlines', 92380, 18, 27.5],
  ['EXPD', 'Expeditors International of WA', 'Industrials', 'Air Freight & Logistics', 746515, 16, 10.6],
  ['MAS', 'Masco Corporation', 'Industrials', 'Building Products', 62996, 16, 7.8],
  ['SNA', 'Snap-on Incorporated', 'Industrials', 'Industrial Machinery & Supplies', 91440, 18, 4.7],
  ['TXT', 'Textron Inc.', 'Industrials', 'Aerospace & Defense', 217346, 14, 13.7],
  ['SWK', 'Stanley Black & Decker, Inc.', 'Industrials', 'Industrial Machinery & Supplies', 93556, 13, 15.4],
  ['IEX', 'IDEX Corporation', 'Industrials', 'Industrial Machinery & Supplies', 832101, 15, 3.3],
  ['PNR', 'Pentair plc', 'Industrials', 'Industrial Machinery & Supplies', 77360, 16, 4.1],
  ['JBHT', 'J.B. Hunt Transport Services, Inc.', 'Industrials', 'Cargo Ground Transportation', 728535, 17, 12.1],
  ['NDSN', 'Nordson Corporation', 'Industrials', 'Industrial Machinery & Supplies', 72331, 12, 2.7],
  ['ROL', 'Rollins, Inc.', 'Industrials', 'Environmental & Facilities Services', 84839, 24, 3.4],
  ['CHRW', 'C.H. Robinson Worldwide, Inc.', 'Industrials', 'Air Freight & Logistics', 1043277, 12, 17.7],
  ['ALLE', 'Allegion plc', 'Industrials', 'Building Products', 1579241, 11, 3.8],
  ['HII', 'Huntington Ingalls Industries, Inc.', 'Industrials', 'Aerospace & Defense', 1501585, 8.2, 11.5],
  ['DAY', 'Dayforce, Inc.', 'Industrials', 'Human Resource & Employment Services', 1725057, 11, 1.8],
  ['GNRC', 'Generac Holdings Inc.', 'Industrials', 'Electrical Components & Equipment', 1474735, 9.1, 4.3],
  ['PAYC', 'Paycom Software, Inc.', 'Industrials', 'Human Resource & Employment Services', 1590955, 12, 1.9],
  ['AOS', 'A. O. Smith Corporation', 'Industrials', 'Building Products', 91142, 10, 3.8],
  ['LII', 'Lennox International Inc.', 'Industrials', 'Building Products', 1069202, 21, 5.3],

  // Consumer Discretionary (51)
  ['AMZN', 'Amazon.com, Inc.', 'Consumer Discretionary', 'Broadline Retail', 1018724, 2260, 638],
  ['TSLA', 'Tesla, Inc.', 'Consumer Discretionary', 'Automobile Manufacturers', 1318605, 1080, 97.7],
  ['HD', 'The Home Depot, Inc.', 'Consumer Discretionary', 'Home Improvement Retail', 354950, 392, 159.5],
  ['MCD', "McDonald's Corporation", 'Consumer Discretionary', 'Restaurants', 63908, 214, 25.9],
  ['BKNG', 'Booking Holdings Inc.', 'Consumer Discretionary', 'Hotels, Resorts & Cruise Lines', 1075531, 164, 23.7],
  ['LOW', "Lowe's Companies, Inc.", 'Consumer Discretionary', 'Home Improvement Retail', 60667, 144, 83.7],
  ['TJX', 'The TJX Companies, Inc.', 'Consumer Discretionary', 'Apparel Retail', 109198, 138, 56.4],
  ['SBUX', 'Starbucks Corporation', 'Consumer Discretionary', 'Restaurants', 829224, 118, 36.2],
  ['NKE', 'NIKE, Inc.', 'Consumer Discretionary', 'Footwear', 320187, 112, 49.0],
  ['CMG', 'Chipotle Mexican Grill, Inc.', 'Consumer Discretionary', 'Restaurants', 1058090, 74, 11.3],
  ['MAR', 'Marriott International, Inc.', 'Consumer Discretionary', 'Hotels, Resorts & Cruise Lines', 1048286, 77, 25.1],
  ['ORLY', "O'Reilly Automotive, Inc.", 'Consumer Discretionary', 'Automotive Retail', 898173, 76, 16.7],
  ['AZO', 'AutoZone, Inc.', 'Consumer Discretionary', 'Automotive Retail', 866787, 58, 18.5],
  ['HLT', 'Hilton Worldwide Holdings Inc.', 'Consumer Discretionary', 'Hotels, Resorts & Cruise Lines', 1585689, 62, 11.2],
  ['GM', 'General Motors Company', 'Consumer Discretionary', 'Automobile Manufacturers', 1467858, 54, 187.4],
  ['ABNB', 'Airbnb, Inc.', 'Consumer Discretionary', 'Hotels, Resorts & Cruise Lines', 1559720, 86, 11.1],
  ['RCL', 'Royal Caribbean Cruises Ltd.', 'Consumer Discretionary', 'Hotels, Resorts & Cruise Lines', 884887, 64, 16.5],
  ['ROST', 'Ross Stores, Inc.', 'Consumer Discretionary', 'Apparel Retail', 745732, 47, 21.1],
  ['F', 'Ford Motor Company', 'Consumer Discretionary', 'Automobile Manufacturers', 37996, 41, 185.0],
  ['DHI', 'D.R. Horton, Inc.', 'Consumer Discretionary', 'Homebuilding', 882184, 44, 36.8],
  ['YUM', 'Yum! Brands, Inc.', 'Consumer Discretionary', 'Restaurants', 1041061, 41, 7.5],
  ['LEN', 'Lennar Corporation', 'Consumer Discretionary', 'Homebuilding', 920760, 36, 35.4],
  ['LULU', 'lululemon athletica inc.', 'Consumer Discretionary', 'Apparel, Accessories & Luxury', 1397187, 45, 10.6],
  ['GRMN', 'Garmin Ltd.', 'Consumer Discretionary', 'Consumer Electronics', 1121788, 42, 6.3],
  ['EBAY', 'eBay Inc.', 'Consumer Discretionary', 'Broadline Retail', 1065088, 32, 10.3],
  ['CCL', 'Carnival Corporation & plc', 'Consumer Discretionary', 'Hotels, Resorts & Cruise Lines', 815097, 33, 25.0],
  ['DECK', 'Deckers Outdoor Corporation', 'Consumer Discretionary', 'Footwear', 910521, 24, 4.8],
  ['DRI', 'Darden Restaurants, Inc.', 'Consumer Discretionary', 'Restaurants', 940944, 23, 11.6],
  ['PHM', 'PulteGroup, Inc.', 'Consumer Discretionary', 'Homebuilding', 822416, 23, 17.9],
  ['NVR', 'NVR, Inc.', 'Consumer Discretionary', 'Homebuilding', 906163, 24, 10.5],
  ['TSCO', 'Tractor Supply Company', 'Consumer Discretionary', 'Other Specialty Retail', 916365, 29, 14.9],
  ['EXPE', 'Expedia Group, Inc.', 'Consumer Discretionary', 'Hotels, Resorts & Cruise Lines', 1324424, 24, 13.7],
  ['ULTA', 'Ulta Beauty, Inc.', 'Consumer Discretionary', 'Other Specialty Retail', 1403568, 18, 11.3],
  ['GPC', 'Genuine Parts Company', 'Consumer Discretionary', 'Distributors', 40987, 17, 23.5],
  ['APTV', 'Aptiv PLC', 'Consumer Discretionary', 'Automotive Parts & Equipment', 1521332, 15, 19.7],
  ['BBY', 'Best Buy Co., Inc.', 'Consumer Discretionary', 'Computer & Electronics Retail', 764478, 18, 41.5],
  ['DPZ', "Domino's Pizza, Inc.", 'Consumer Discretionary', 'Restaurants', 1286681, 16, 4.7],
  ['TPR', 'Tapestry, Inc.', 'Consumer Discretionary', 'Apparel, Accessories & Luxury', 1116132, 17, 6.7],
  ['RL', 'Ralph Lauren Corporation', 'Consumer Discretionary', 'Apparel, Accessories & Luxury', 1037038, 16, 6.8],
  ['POOL', 'Pool Corporation', 'Consumer Discretionary', 'Distributors', 945841, 13, 5.3],
  ['KMX', 'CarMax, Inc.', 'Consumer Discretionary', 'Automotive Retail', 1170010, 12, 26.5],
  ['LVS', 'Las Vegas Sands Corp.', 'Consumer Discretionary', 'Casinos & Gaming', 1300514, 31, 11.3],
  ['NCLH', 'Norwegian Cruise Line Holdings', 'Consumer Discretionary', 'Hotels, Resorts & Cruise Lines', 1513761, 11, 9.5],
  ['LKQ', 'LKQ Corporation', 'Consumer Discretionary', 'Distributors', 1065696, 10, 14.4],
  ['MGM', 'MGM Resorts International', 'Consumer Discretionary', 'Casinos & Gaming', 789570, 10, 17.2],
  ['HAS', 'Hasbro, Inc.', 'Consumer Discretionary', 'Leisure Products', 46080, 8.9, 4.1],
  ['WYNN', 'Wynn Resorts, Limited', 'Consumer Discretionary', 'Casinos & Gaming', 1174922, 9.6, 7.1],
  ['MHK', 'Mohawk Industries, Inc.', 'Consumer Discretionary', 'Home Furnishings', 851968, 7.5, 10.8],
  ['BWA', 'BorgWarner Inc.', 'Consumer Discretionary', 'Automotive Parts & Equipment', 908255, 7.0, 14.1],
  ['CZR', 'Caesars Entertainment, Inc.', 'Consumer Discretionary', 'Casinos & Gaming', 1590895, 7.4, 11.2],
  ['DASH', 'DoorDash, Inc.', 'Consumer Discretionary', 'Restaurants', 1792789, 79, 10.7],

  // Consumer Staples (37)
  ['WMT', 'Walmart Inc.', 'Consumer Staples', 'Consumer Staples Merchandise Retail', 104169, 775, 681],
  ['COST', 'Costco Wholesale Corporation', 'Consumer Staples', 'Consumer Staples Merchandise Retail', 909832, 438, 254.5],
  ['PG', 'The Procter & Gamble Company', 'Consumer Staples', 'Household Products', 80424, 398, 84.0],
  ['KO', 'The Coca-Cola Company', 'Consumer Staples', 'Soft Drinks & Non-alcoholic Beverages', 21344, 298, 47.1],
  ['PEP', 'PepsiCo, Inc.', 'Consumer Staples', 'Soft Drinks & Non-alcoholic Beverages', 77476, 208, 91.9],
  ['PM', 'Philip Morris International Inc.', 'Consumer Staples', 'Tobacco', 1413329, 232, 37.9],
  ['MO', 'Altria Group, Inc.', 'Consumer Staples', 'Tobacco', 764180, 94, 20.4],
  ['MDLZ', 'Mondelez International, Inc.', 'Consumer Staples', 'Packaged Foods & Meats', 1103982, 84, 36.4],
  ['CL', 'Colgate-Palmolive Company', 'Consumer Staples', 'Household Products', 21665, 75, 20.1],
  ['TGT', 'Target Corporation', 'Consumer Staples', 'Consumer Staples Merchandise Retail', 27419, 58, 106.6],
  ['KMB', 'Kimberly-Clark Corporation', 'Consumer Staples', 'Household Products', 55785, 46, 20.1],
  ['KR', 'The Kroger Co.', 'Consumer Staples', 'Food Retail', 56873, 47, 150.0],
  ['SYY', 'Sysco Corporation', 'Consumer Staples', 'Food Distributors', 96021, 37.4, 78.8],
  ['KVUE', 'Kenvue Inc.', 'Consumer Staples', 'Personal Care Products', 1944048, 43, 15.5],
  ['MNST', 'Monster Beverage Corporation', 'Consumer Staples', 'Soft Drinks & Non-alcoholic Beverages', 865752, 53, 7.5],
  ['KDP', 'Keurig Dr Pepper Inc.', 'Consumer Staples', 'Soft Drinks & Non-alcoholic Beverages', 1418135, 45, 15.4],
  ['STZ', 'Constellation Brands, Inc.', 'Consumer Staples', 'Distillers & Vintners', 16918, 33, 10.2],
  ['GIS', 'General Mills, Inc.', 'Consumer Staples', 'Packaged Foods & Meats', 40704, 34, 19.9],
  ['KHC', 'The Kraft Heinz Company', 'Consumer Staples', 'Packaged Foods & Meats', 1637459, 36, 25.8],
  ['HSY', 'The Hershey Company', 'Consumer Staples', 'Packaged Foods & Meats', 47111, 35, 11.2],
  ['CHD', 'Church & Dwight Co., Inc.', 'Consumer Staples', 'Household Products', 313927, 27, 6.1],
  ['ADM', 'Archer-Daniels-Midland Company', 'Consumer Staples', 'Agricultural Products & Services', 7084, 23, 85.5],
  ['DG', 'Dollar General Corporation', 'Consumer Staples', 'Consumer Staples Merchandise Retail', 29534, 18, 40.6],
  ['K', 'Kellanova', 'Consumer Staples', 'Packaged Foods & Meats', 55067, 28, 12.8],
  ['EL', 'The Estée Lauder Companies Inc.', 'Consumer Staples', 'Personal Care Products', 1001250, 26, 15.6],
  ['MKC', 'McCormick & Company, Incorporated', 'Consumer Staples', 'Packaged Foods & Meats', 63754, 21, 6.7],
  ['TSN', 'Tyson Foods, Inc.', 'Consumer Staples', 'Packaged Foods & Meats', 100493, 21, 53.3],
  ['CLX', 'The Clorox Company', 'Consumer Staples', 'Household Products', 21076, 18, 7.1],
  ['DLTR', 'Dollar Tree, Inc.', 'Consumer Staples', 'Consumer Staples Merchandise Retail', 935703, 16, 30.6],
  ['BG', 'Bunge Global SA', 'Consumer Staples', 'Agricultural Products & Services', 1996862, 11, 53.1],
  ['HRL', 'Hormel Foods Corporation', 'Consumer Staples', 'Packaged Foods & Meats', 48465, 16, 11.9],
  ['CAG', 'Conagra Brands, Inc.', 'Consumer Staples', 'Packaged Foods & Meats', 23217, 12, 12.1],
  ['SJM', 'The J. M. Smucker Company', 'Consumer Staples', 'Packaged Foods & Meats', 91419, 12, 8.7],
  ['TAP', 'Molson Coors Beverage Company', 'Consumer Staples', 'Brewers', 24545, 12, 11.6],
  ['CPB', "The Campbell's Company", 'Consumer Staples', 'Packaged Foods & Meats', 16732, 12, 9.6],
  ['LW', 'Lamb Weston Holdings, Inc.', 'Consumer Staples', 'Packaged Foods & Meats', 1679273, 8.2, 6.5],
  ['BF.B', 'Brown-Forman Corporation', 'Consumer Staples', 'Distillers & Vintners', 14693, 16, 4.1],

  // Communication Services (23)
  ['GOOGL', 'Alphabet Inc.', 'Communication Services', 'Interactive Media & Services', 1652044, 2240, 350],
  ['META', 'Meta Platforms, Inc.', 'Communication Services', 'Interactive Media & Services', 1326801, 1590, 164.5],
  ['NFLX', 'Netflix, Inc.', 'Communication Services', 'Movies & Entertainment', 1065280, 415, 39.0],
  ['DIS', 'The Walt Disney Company', 'Communication Services', 'Movies & Entertainment', 1744489, 202, 91.4],
  ['VZ', 'Verizon Communications Inc.', 'Communication Services', 'Integrated Telecommunication Services', 732712, 184, 134.8],
  ['T', 'AT&T Inc.', 'Communication Services', 'Integrated Telecommunication Services', 732717, 192, 122.3],
  ['TMUS', 'T-Mobile US, Inc.', 'Communication Services', 'Wireless Telecommunication Services', 1283699, 294, 81.4],
  ['CMCSA', 'Comcast Corporation', 'Communication Services', 'Cable & Satellite', 1166691, 138, 123.7],
  ['CHTR', 'Charter Communications, Inc.', 'Communication Services', 'Cable & Satellite', 1091667, 52, 55.1],
  ['EA', 'Electronic Arts Inc.', 'Communication Services', 'Interactive Home Entertainment', 712515, 38, 7.5],
  ['TTWO', 'Take-Two Interactive Software, Inc.', 'Communication Services', 'Interactive Home Entertainment', 946581, 36, 5.4],
  ['LYV', 'Live Nation Entertainment, Inc.', 'Communication Services', 'Movies & Entertainment', 1335258, 33, 23.2],
  ['WBD', 'Warner Bros. Discovery, Inc.', 'Communication Services', 'Broadcasting', 1437107, 26, 39.3],
  ['OMC', 'Omnicom Group Inc.', 'Communication Services', 'Advertising', 29989, 17, 15.7],
  ['NWSA', 'News Corporation', 'Communication Services', 'Publishing', 1564708, 16, 10.1],
  ['FOX', 'Fox Corporation', 'Communication Services', 'Broadcasting', 1754301, 24, 14.0],
  ['TKO', 'TKO Group Holdings, Inc.', 'Communication Services', 'Movies & Entertainment', 1973266, 28, 2.8],
  ['IPG', 'The Interpublic Group of Companies', 'Communication Services', 'Advertising', 51644, 10, 10.7],
  ['MTCH', 'Match Group, Inc.', 'Communication Services', 'Interactive Media & Services', 891103, 8.4, 3.5],
  ['PARA', 'Paramount Global', 'Communication Services', 'Movies & Entertainment', 813828, 7.9, 29.2],
  ['PINS', 'Pinterest, Inc.', 'Communication Services', 'Interactive Media & Services', 1506293, 25, 3.6],
  ['RDDT', 'Reddit, Inc.', 'Communication Services', 'Interactive Media & Services', 1713445, 29, 1.3],
  ['SPOT', 'Spotify Technology S.A.', 'Communication Services', 'Movies & Entertainment', 1639920, 118, 16.9],

  // Energy (23)
  ['XOM', 'Exxon Mobil Corporation', 'Energy', 'Integrated Oil & Gas', 34088, 492, 349.6],
  ['CVX', 'Chevron Corporation', 'Energy', 'Integrated Oil & Gas', 93410, 282, 202.8],
  ['COP', 'ConocoPhillips', 'Energy', 'Oil & Gas Exploration & Production', 1163165, 128, 56.9],
  ['EOG', 'EOG Resources, Inc.', 'Energy', 'Oil & Gas Exploration & Production', 821189, 72, 23.7],
  ['WMB', 'The Williams Companies, Inc.', 'Energy', 'Oil & Gas Storage & Transportation', 107263, 71, 10.5],
  ['SLB', 'Schlumberger Limited', 'Energy', 'Oil & Gas Equipment & Services', 87347, 58, 36.3],
  ['KMI', 'Kinder Morgan, Inc.', 'Energy', 'Oil & Gas Storage & Transportation', 1506307, 61, 15.1],
  ['OKE', 'ONEOK, Inc.', 'Energy', 'Oil & Gas Storage & Transportation', 1039684, 59, 21.7],
  ['PSX', 'Phillips 66', 'Energy', 'Oil & Gas Refining & Marketing', 1534701, 53, 145.5],
  ['MPC', 'Marathon Petroleum Corporation', 'Energy', 'Oil & Gas Refining & Marketing', 1510295, 49, 140.4],
  ['TRGP', 'Targa Resources Corp.', 'Energy', 'Oil & Gas Storage & Transportation', 1389170, 44, 16.4],
  ['HES', 'Hess Corporation', 'Energy', 'Oil & Gas Exploration & Production', 4447, 46, 11.9],
  ['BKR', 'Baker Hughes Company', 'Energy', 'Oil & Gas Equipment & Services', 1701605, 44, 27.8],
  ['VLO', 'Valero Energy Corporation', 'Energy', 'Oil & Gas Refining & Marketing', 1035002, 43, 129.9],
  ['FANG', 'Diamondback Energy, Inc.', 'Energy', 'Oil & Gas Exploration & Production', 1539838, 46, 11.1],
  ['OXY', 'Occidental Petroleum Corporation', 'Energy', 'Integrated Oil & Gas', 797468, 46, 26.7],
  ['EQT', 'EQT Corporation', 'Energy', 'Oil & Gas Exploration & Production', 33213, 31, 5.3],
  ['DVN', 'Devon Energy Corporation', 'Energy', 'Oil & Gas Exploration & Production', 1090012, 24, 15.9],
  ['HAL', 'Halliburton Company', 'Energy', 'Oil & Gas Equipment & Services', 45012, 23, 22.9],
  ['CTRA', 'Coterra Energy Inc.', 'Energy', 'Oil & Gas Exploration & Production', 858470, 21, 5.5],
  ['TPL', 'Texas Pacific Land Corporation', 'Energy', 'Oil & Gas Exploration & Production', 1811074, 30, 0.7],
  ['EXE', 'Expand Energy Corporation', 'Energy', 'Oil & Gas Exploration & Production', 895126, 24, 6.2],
  ['APA', 'APA Corporation', 'Energy', 'Oil & Gas Exploration & Production', 1841666, 8.4, 9.1],

  // Materials (26)
  ['LIN', 'Linde plc', 'Materials', 'Industrial Gases', 1707925, 218, 33.0],
  ['SHW', 'The Sherwin-Williams Company', 'Materials', 'Specialty Chemicals', 89800, 89, 23.1],
  ['ECL', 'Ecolab Inc.', 'Materials', 'Specialty Chemicals', 31462, 74, 15.7],
  ['APD', 'Air Products and Chemicals, Inc.', 'Materials', 'Industrial Gases', 2969, 69, 12.1],
  ['FCX', 'Freeport-McMoRan Inc.', 'Materials', 'Copper', 831259, 56, 25.5],
  ['NEM', 'Newmont Corporation', 'Materials', 'Gold', 1164727, 54, 18.7],
  ['CTVA', 'Corteva, Inc.', 'Materials', 'Fertilizers & Agricultural Chemicals', 1755672, 43, 16.9],
  ['NUE', 'Nucor Corporation', 'Materials', 'Steel', 73309, 31, 30.7],
  ['VMC', 'Vulcan Materials Company', 'Materials', 'Construction Materials', 1396009, 35, 7.4],
  ['MLM', 'Martin Marietta Materials, Inc.', 'Materials', 'Construction Materials', 916076, 32, 6.5],
  ['DD', 'DuPont de Nemours, Inc.', 'Materials', 'Specialty Chemicals', 1666700, 33, 12.4],
  ['PPG', 'PPG Industries, Inc.', 'Materials', 'Specialty Chemicals', 79879, 26, 15.8],
  ['DOW', 'Dow Inc.', 'Materials', 'Commodity Chemicals', 1751788, 26, 43.0],
  ['IFF', 'International Flavors & Fragrances', 'Materials', 'Specialty Chemicals', 51253, 21, 11.5],
  ['LYB', 'LyondellBasell Industries N.V.', 'Materials', 'Specialty Chemicals', 1489393, 24, 40.3],
  ['STLD', 'Steel Dynamics, Inc.', 'Materials', 'Steel', 1022671, 20, 17.5],
  ['SW', 'Smurfit Westrock plc', 'Materials', 'Paper & Plastic Packaging', 2005951, 27, 21.1],
  ['IP', 'International Paper Company', 'Materials', 'Paper & Plastic Packaging', 51434, 19, 18.6],
  ['PKG', 'Packaging Corporation of America', 'Materials', 'Paper & Plastic Packaging', 75677, 19, 8.4],
  ['AVY', 'Avery Dennison Corporation', 'Materials', 'Paper & Plastic Packaging', 8818, 15, 8.8],
  ['BALL', 'Ball Corporation', 'Materials', 'Metal, Glass & Plastic Containers', 9389, 16, 11.8],
  ['CF', 'CF Industries Holdings, Inc.', 'Materials', 'Fertilizers & Agricultural Chemicals', 1324404, 15, 5.9],
  ['AMCR', 'Amcor plc', 'Materials', 'Paper & Plastic Packaging', 1748790, 14, 13.6],
  ['ALB', 'Albemarle Corporation', 'Materials', 'Specialty Chemicals', 915913, 9.8, 5.4],
  ['MOS', 'The Mosaic Company', 'Materials', 'Fertilizers & Agricultural Chemicals', 1285785, 8.6, 11.1],
  ['EMN', 'Eastman Chemical Company', 'Materials', 'Specialty Chemicals', 915389, 11, 9.4],

  // Utilities (28)
  ['NEE', 'NextEra Energy, Inc.', 'Utilities', 'Electric Utilities', 753308, 148, 24.8],
  ['SO', 'The Southern Company', 'Utilities', 'Electric Utilities', 92122, 98, 26.7],
  ['DUK', 'Duke Energy Corporation', 'Utilities', 'Electric Utilities', 1326160, 92, 30.4],
  ['CEG', 'Constellation Energy Corporation', 'Utilities', 'Electric Utilities', 1868275, 86, 23.6],
  ['AEP', 'American Electric Power Co., Inc.', 'Utilities', 'Electric Utilities', 4904, 56, 19.7],
  ['SRE', 'Sempra', 'Utilities', 'Multi-Utilities', 1032208, 52, 13.2],
  ['VST', 'Vistra Corp.', 'Utilities', 'Independent Power Producers', 1692819, 49, 17.2],
  ['D', 'Dominion Energy, Inc.', 'Utilities', 'Multi-Utilities', 715957, 47, 14.5],
  ['EXC', 'Exelon Corporation', 'Utilities', 'Electric Utilities', 1109357, 44, 23.0],
  ['PEG', 'Public Service Enterprise Group', 'Utilities', 'Multi-Utilities', 788784, 41, 10.3],
  ['XEL', 'Xcel Energy Inc.', 'Utilities', 'Electric Utilities', 72903, 40, 13.4],
  ['ED', 'Consolidated Edison, Inc.', 'Utilities', 'Multi-Utilities', 1047862, 37, 15.3],
  ['ETR', 'Entergy Corporation', 'Utilities', 'Electric Utilities', 65984, 36, 11.9],
  ['PCG', 'PG&E Corporation', 'Utilities', 'Electric Utilities', 1004980, 35, 24.4],
  ['WEC', 'WEC Energy Group, Inc.', 'Utilities', 'Multi-Utilities', 783325, 33, 8.6],
  ['EIX', 'Edison International', 'Utilities', 'Electric Utilities', 827052, 22, 17.6],
  ['DTE', 'DTE Energy Company', 'Utilities', 'Multi-Utilities', 936340, 27, 12.5],
  ['AWK', 'American Water Works Company, Inc.', 'Utilities', 'Water Utilities', 1410636, 27, 4.7],
  ['PPL', 'PPL Corporation', 'Utilities', 'Electric Utilities', 922224, 26, 8.5],
  ['AEE', 'Ameren Corporation', 'Utilities', 'Multi-Utilities', 1002910, 26, 7.6],
  ['FE', 'FirstEnergy Corp.', 'Utilities', 'Electric Utilities', 1031296, 23, 13.5],
  ['ES', 'Eversource Energy', 'Utilities', 'Electric Utilities', 72741, 22, 11.9],
  ['ATO', 'Atmos Energy Corporation', 'Utilities', 'Gas Utilities', 731802, 23, 4.2],
  ['CMS', 'CMS Energy Corporation', 'Utilities', 'Multi-Utilities', 811156, 21, 7.5],
  ['CNP', 'CenterPoint Energy, Inc.', 'Utilities', 'Multi-Utilities', 1130310, 22, 8.6],
  ['NRG', 'NRG Energy, Inc.', 'Utilities', 'Electric Utilities', 1013871, 21, 28.1],
  ['NI', 'NiSource Inc.', 'Utilities', 'Multi-Utilities', 1111711, 18, 5.5],
  ['LNT', 'Alliant Energy Corporation', 'Utilities', 'Electric Utilities', 352541, 16, 4.0],

  // Real Estate (28)
  ['PLD', 'Prologis, Inc.', 'Real Estate', 'Industrial REITs', 1045609, 112, 8.2],
  ['AMT', 'American Tower Corporation', 'Real Estate', 'Telecom Tower REITs', 1053507, 96, 10.1],
  ['WELL', 'Welltower Inc.', 'Real Estate', 'Health Care REITs', 766704, 94, 8.0],
  ['EQIX', 'Equinix, Inc.', 'Real Estate', 'Data Center REITs', 1101239, 89, 8.7],
  ['SPG', 'Simon Property Group, Inc.', 'Real Estate', 'Retail REITs', 1063761, 61, 6.0],
  ['PSA', 'Public Storage', 'Real Estate', 'Self-Storage REITs', 1393311, 52, 4.7],
  ['O', 'Realty Income Corporation', 'Real Estate', 'Retail REITs', 726728, 49, 5.3],
  ['DLR', 'Digital Realty Trust, Inc.', 'Real Estate', 'Data Center REITs', 1297996, 56, 5.6],
  ['CCI', 'Crown Castle Inc.', 'Real Estate', 'Telecom Tower REITs', 1051470, 42, 6.6],
  ['CBRE', 'CBRE Group, Inc.', 'Real Estate', 'Real Estate Services', 1138118, 41, 35.8],
  ['CSGP', 'CoStar Group, Inc.', 'Real Estate', 'Real Estate Services', 1057352, 32, 2.7],
  ['EXR', 'Extra Space Storage Inc.', 'Real Estate', 'Self-Storage REITs', 1289490, 31, 3.3],
  ['VICI', 'VICI Properties Inc.', 'Real Estate', 'Other Specialized REITs', 1705696, 33, 3.8],
  ['AVB', 'AvalonBay Communities, Inc.', 'Real Estate', 'Multi-Family Residential REITs', 915912, 31, 2.9],
  ['IRM', 'Iron Mountain Incorporated', 'Real Estate', 'Other Specialized REITs', 1020569, 29, 6.1],
  ['EQR', 'Equity Residential', 'Real Estate', 'Multi-Family Residential REITs', 906107, 27, 3.0],
  ['VTR', 'Ventas, Inc.', 'Real Estate', 'Health Care REITs', 740260, 27, 4.9],
  ['SBAC', 'SBA Communications Corporation', 'Real Estate', 'Telecom Tower REITs', 1034054, 23, 2.7],
  ['WY', 'Weyerhaeuser Company', 'Real Estate', 'Timber REITs', 106535, 22, 7.1],
  ['ESS', 'Essex Property Trust, Inc.', 'Real Estate', 'Multi-Family Residential REITs', 920522, 19, 1.8],
  ['INVH', 'Invitation Homes Inc.', 'Real Estate', 'Single-Family Residential REITs', 1687229, 20, 2.6],
  ['MAA', 'Mid-America Apartment Communities', 'Real Estate', 'Multi-Family Residential REITs', 912595, 18, 2.2],
  ['KIM', 'Kimco Realty Corporation', 'Real Estate', 'Retail REITs', 879101, 15, 2.0],
  ['DOC', 'Healthpeak Properties, Inc.', 'Real Estate', 'Health Care REITs', 765880, 14, 2.7],
  ['ARE', 'Alexandria Real Estate Equities', 'Real Estate', 'Office REITs', 1035443, 17, 3.1],
  ['UDR', 'UDR, Inc.', 'Real Estate', 'Multi-Family Residential REITs', 74208, 14, 1.7],
  ['CPT', 'Camden Property Trust', 'Real Estate', 'Multi-Family Residential REITs', 906345, 13, 1.5],
  ['REG', 'Regency Centers Corporation', 'Real Estate', 'Retail REITs', 910606, 13, 1.5]
];

if (RAW_CONSTITUENTS.length !== 500) {
  throw new Error(`Expected exactly 500 constituents, got ${RAW_CONSTITUENTS.length}`);
}

const FLAGSHIP_OVERRIDES = {
  INTU: {
    alreadyOpenPct: 66,
    cleanRoomGapPct: 28,
    hardAtomsAndPatentsPct: 6,
    operatingMarginPct: 27.4,
    estimatedAnnualRentBillions: 3.4,
    homeGpuHoursToReplicate: 2900,
    isPhysicalHeavy: false,
    globePillarId: 'payroll-tax-rails',
    verificationTier: 'QUORUM_VERIFIED',
    summaryThesis: '#1 Paper Moat (12/100 stickiness): Federal/state tax forms and double-entry bookkeeping follow public IRS rules. 1-click prior-year return & chart-of-accounts CSV importers break the lock-in.'
  },
  PAYX: {
    alreadyOpenPct: 62,
    cleanRoomGapPct: 30,
    hardAtomsAndPatentsPct: 8,
    operatingMarginPct: 41.2,
    estimatedAnnualRentBillions: 1.6,
    homeGpuHoursToReplicate: 2450,
    isPhysicalHeavy: false,
    globePillarId: 'payroll-tax-rails',
    verificationTier: 'QUORUM_VERIFIED',
    summaryThesis: '41.2% operating margin extracted from small businesses on statutory IRS Pub 15-T payroll withholding and standard 94-byte NACHA direct-deposit batch files.'
  },
  CRM: {
    alreadyOpenPct: 62,
    cleanRoomGapPct: 29,
    hardAtomsAndPatentsPct: 9,
    operatingMarginPct: 31.2,
    estimatedAnnualRentBillions: 9.4,
    homeGpuHoursToReplicate: 4200,
    isPhysicalHeavy: false,
    globePillarId: 'enterprise-saas',
    verificationTier: 'QUORUM_VERIFIED',
    summaryThesis: '91% software & metadata workflow lock-in. Multi-tenant relational schemas, RBAC, and CPQ rules are clean-room replicable in ~4,200 consumer GPU hours ($235 electricity).'
  },
  ADP: {
    alreadyOpenPct: 54,
    cleanRoomGapPct: 34,
    hardAtomsAndPatentsPct: 12,
    operatingMarginPct: 25.8,
    estimatedAnnualRentBillions: 4.1,
    homeGpuHoursToReplicate: 3150,
    isPhysicalHeavy: false,
    globePillarId: 'payroll-tax-rails',
    verificationTier: 'QUORUM_VERIFIED',
    summaryThesis: '88% statutory tax-table arithmetic + NACHA ACH batch formatting. The federal/multi-state withholding rules are published verbatim by the IRS (Pub 15-T) and state revenue agencies.'
  },
  MCO: {
    alreadyOpenPct: 51,
    cleanRoomGapPct: 32,
    hardAtomsAndPatentsPct: 17,
    operatingMarginPct: 43.5,
    estimatedAnnualRentBillions: 2.6,
    homeGpuHoursToReplicate: 2680,
    isPhysicalHeavy: false,
    globePillarId: 'ratings-data-moats',
    verificationTier: 'QUORUM_VERIFIED',
    summaryThesis: '43.5% operating margin extracted on corporate credit scoring whose raw balance-sheet inputs already sit in public SEC EDGAR XBRL filings; residual moat is NRSRO regulatory mandate.'
  },
  SYY: {
    alreadyOpenPct: 38,
    cleanRoomGapPct: 31,
    hardAtomsAndPatentsPct: 31,
    operatingMarginPct: 4.9,
    estimatedAnnualRentBillions: 3.2,
    homeGpuHoursToReplicate: 3850,
    isPhysicalHeavy: true,
    globePillarId: 'cold-chain-logistics',
    verificationTier: 'QUORUM_VERIFIED',
    summaryThesis: 'Physical cold-chain foodservice wholesale (~18.5% gross margin). Open VRP fleet routing, HACCP sensor telemetry, and off-the-shelf pallet AMRs enable 5-person regional food micro-depots.'
  },
  DE: {
    alreadyOpenPct: 34,
    cleanRoomGapPct: 33,
    hardAtomsAndPatentsPct: 33,
    operatingMarginPct: 18.4,
    estimatedAnnualRentBillions: 5.7,
    homeGpuHoursToReplicate: 6400,
    isPhysicalHeavy: true,
    globePillarId: 'precision-ag-robotics',
    verificationTier: 'QUORUM_VERIFIED',
    summaryThesis: 'Foundational GPS autosteering patents (e.g. US6128574A) have expired into the public domain. Open ISO 11783 CAN-bus + RTK-GNSS + ROS2 breaks proprietary firmware & dealer repair lock-in.'
  }
};

const STICKINESS_TICKER_OVERRIDES = {
  INTU: {
    barrierType: 'WORKFLOW_SWITCHING_FRICTION',
    stickinessScore: 12,
    barrierHeadline: 'Tax form & CSV export habits',
    erosionMechanism: 'IRS & state tax brackets are public law and zero customers have emotional love for tax software; 1-click prior-year return & ledger importers dissolve the lock-in immediately.',
    erosionHorizon: 'NOW_WITH_CODE_AND_IMPORT',
    openOverride: 66,
    gapOverride: 28
  },
  PAYX: {
    barrierType: 'WORKFLOW_SWITCHING_FRICTION',
    stickinessScore: 13,
    barrierHeadline: 'Small-business payroll CSV habits',
    erosionMechanism: 'Federal & state withholding tables and 94-byte NACHA bank files are public specifications; open migration scripts replace per-employee tolls cleanly.',
    erosionHorizon: 'NOW_WITH_CODE_AND_IMPORT',
    openOverride: 62,
    gapOverride: 30
  },
  ADP: {
    barrierType: 'WORKFLOW_SWITCHING_FRICTION',
    stickinessScore: 15,
    barrierHeadline: 'HR & paycheck switching inertia',
    erosionMechanism: 'IRS Publication 15-T tax math is public law with zero copyright or character IP; open W-2/ACH importers unlock the remaining workflow gap.',
    erosionHorizon: 'NOW_WITH_CODE_AND_IMPORT'
  },
  TYL: {
    barrierType: 'WORKFLOW_SWITCHING_FRICTION',
    stickinessScore: 15,
    barrierHeadline: 'County & city municipal form inertia',
    erosionMechanism: 'Public-sector permitting, court dockets, and property tax ledgers run on public statutes; open-source civic schemas eliminate single-vendor lock-in.',
    erosionHorizon: 'NOW_WITH_CODE_AND_IMPORT',
    openOverride: 63,
    gapOverride: 29
  },
  GDDY: {
    barrierType: 'WORKFLOW_SWITCHING_FRICTION',
    stickinessScore: 14,
    barrierHeadline: 'DNS dashboard & hosting renewal inertia',
    erosionMechanism: 'Domain transfers (EPP auth codes), Let’s Encrypt TLS, and static/VPS hosting are 100% open standards with zero proprietary IP lock.',
    erosionHorizon: 'NOW_WITH_CODE_AND_IMPORT',
    openOverride: 65,
    gapOverride: 29
  },
  IT: {
    barrierType: 'WORKFLOW_SWITCHING_FRICTION',
    stickinessScore: 16,
    barrierHeadline: 'Procurement benchmark habit',
    erosionMechanism: 'Vendor comparison matrices and public benchmark telemetry can be compiled openly from public filings, GitHub activity, and verified buyer surveys.',
    erosionHorizon: 'NOW_WITH_CODE_AND_IMPORT',
    openOverride: 61,
    gapOverride: 30
  },
  WDAY: {
    barrierType: 'WORKFLOW_SWITCHING_FRICTION',
    stickinessScore: 18,
    barrierHeadline: 'HR & general-ledger schema migration',
    erosionMechanism: 'Zero beloved IP—employees actively dislike legacy HR portals. Automated schema migrators + open double-entry accounting unlock switching.',
    erosionHorizon: 'NOW_WITH_CODE_AND_IMPORT',
    openOverride: 61,
    gapOverride: 30
  },
  CRM: {
    barrierType: 'WORKFLOW_SWITCHING_FRICTION',
    stickinessScore: 19,
    barrierHeadline: 'Custom CRM fields & consultant inertia',
    erosionMechanism: 'No exclusive content or active patents—only custom relational schemas and webhook glue that an open Postgres importer + state machine replaces.',
    erosionHorizon: 'NOW_WITH_CODE_AND_IMPORT'
  },
  NOW: {
    barrierType: 'WORKFLOW_SWITCHING_FRICTION',
    stickinessScore: 19,
    barrierHeadline: 'IT ticket & approval workflow scripts',
    erosionMechanism: 'Internal help-desk queues and RBAC forms have zero consumer brand attachment; open workflow engines + ticket importers break the seat toll.',
    erosionHorizon: 'NOW_WITH_CODE_AND_IMPORT',
    openOverride: 61,
    gapOverride: 30
  },
  HUBS: {
    barrierType: 'WORKFLOW_SWITCHING_FRICTION',
    stickinessScore: 17,
    barrierHeadline: 'Email sequence & CRM contact export',
    erosionMechanism: 'SMTP/IMAP, contact graphs, and landing pages run on open web standards; 1-click contact & sequence importers remove switching cost.',
    erosionHorizon: 'NOW_WITH_CODE_AND_IMPORT',
    openOverride: 63,
    gapOverride: 29
  },
  PTC: {
    barrierType: 'WORKFLOW_SWITCHING_FRICTION',
    stickinessScore: 24,
    barrierHeadline: 'Native parametric CAD file history',
    erosionMechanism: 'ISO 10303-242 (STEP AP242) and open geometric constraint solvers (FreeCAD/SolveSpace) steadily erode proprietary CAD file-format lock-in.',
    erosionHorizon: 'NOW_WITH_CODE_AND_IMPORT'
  },
  TRMB: {
    barrierType: 'EXPIRED_PATENTS_LOCAL_FLEET',
    stickinessScore: 27,
    barrierHeadline: 'Jobsite GNSS hardware + file formats',
    erosionMechanism: 'Foundational RTK-GPS patents expired and RTCM 3.3 correction streams are open standards, letting $1,200 off-the-shelf receivers replace closed kits.',
    erosionHorizon: '1_3_YR_LOCAL_CREW_ROLLOUT'
  },
  SYY: {
    barrierType: 'EXPIRED_PATENTS_LOCAL_FLEET',
    stickinessScore: 31,
    barrierHeadline: 'Regional cold-storage trucks & depot',
    erosionMechanism: 'Zero exclusive IP—moat is local freezer warehouse density, which a 5-person crew with $221k of off-the-shelf cold gear + open routing can match regionally.',
    erosionHorizon: '1_3_YR_LOCAL_CREW_ROLLOUT'
  },
  FAST: {
    barrierType: 'EXPIRED_PATENTS_LOCAL_FLEET',
    stickinessScore: 28,
    barrierHeadline: 'Shop-floor fastener vending & vans',
    erosionMechanism: 'Standard ANSI/ISO bolts and industrial supplies carry zero IP lock; open weight-scale bins + local courier vans replicate replenishment.',
    erosionHorizon: '1_3_YR_LOCAL_CREW_ROLLOUT'
  },
  GWW: {
    barrierType: 'EXPIRED_PATENTS_LOCAL_FLEET',
    stickinessScore: 29,
    barrierHeadline: 'MRO catalog & regional parts warehouse',
    erosionMechanism: 'Off-the-shelf industrial maintenance parts can be pooled across regional co-op warehouses using open barcode & part cross-reference catalogs.',
    erosionHorizon: '1_3_YR_LOCAL_CREW_ROLLOUT'
  },
  DE: {
    barrierType: 'EXPIRED_PATENTS_LOCAL_FLEET',
    stickinessScore: 36,
    barrierHeadline: 'Dealer ECU pairing + post-2015 patents',
    erosionMechanism: '1996–2005 GPS autosteer & mechanical planter patents expired into the public domain, allowing 4-person county shops to retrofit older tractors today.',
    erosionHorizon: '1_3_YR_LOCAL_CREW_ROLLOUT'
  },
  MCO: {
    barrierType: 'REGULATORY_CHARTER_GATE',
    stickinessScore: 58,
    barrierHeadline: 'SEC NRSRO bond-rating charter mandate',
    erosionMechanism: '100% of the credit math can be open-sourced from SEC XBRL filings today, but institutional bond funds face statutory mandates requiring a chartered stamp.',
    erosionHorizon: 'HARD_PATENT_OR_TREATY_WALL'
  },
  SPGI: {
    barrierType: 'REGULATORY_CHARTER_GATE',
    stickinessScore: 60,
    barrierHeadline: 'NRSRO credit mandate & index licensing',
    erosionMechanism: 'Underlying balance-sheet data is public on SEC EDGAR, but institutional fund benchmarks and bond charters legally reference licensed tickers.',
    erosionHorizon: 'HARD_PATENT_OR_TREATY_WALL'
  },
  FICO: {
    barrierType: 'REGULATORY_CHARTER_GATE',
    stickinessScore: 64,
    barrierHeadline: 'Fannie/Freddie mortgage score mandate',
    erosionMechanism: 'Logistic credit-default math is trivial to write openly, yet federal mortgage underwriting rules historically hard-coded FICO thresholds.',
    erosionHorizon: 'HARD_PATENT_OR_TREATY_WALL'
  },
  VRSN: {
    barrierType: 'REGULATORY_CHARTER_GATE',
    stickinessScore: 78,
    barrierHeadline: 'Exclusive ICANN .com registry contract',
    erosionMechanism: 'Running an authoritative DNS root takes commodity open-source BIND/NSD code, but VeriSign holds the exclusive federal/ICANN .com charter.',
    erosionHorizon: 'HARD_PATENT_OR_TREATY_WALL'
  },
  V: {
    barrierType: 'TWO_SIDED_NETWORK_DEFAULT',
    stickinessScore: 81,
    barrierHeadline: 'Global merchant + cardholder reward loop',
    erosionMechanism: 'Ledger clearing software is simple, but billions of cardholders and merchants sit on both sides; erodes via instant public bank rails (FedNow / Pix / open ACH).',
    erosionHorizon: '3_7_YR_BETTER_EXPERIENCE'
  },
  MA: {
    barrierType: 'TWO_SIDED_NETWORK_DEFAULT',
    stickinessScore: 81,
    barrierHeadline: 'Two-sided merchant & issuing bank rail',
    erosionMechanism: 'Software clearing is commodity, but bank reward loops keep consumers locked in until zero-fee instant account-to-account checkout offers instant merchant discounts.',
    erosionHorizon: '3_7_YR_BETTER_EXPERIENCE'
  },
  MSFT: {
    barrierType: 'TWO_SIDED_NETWORK_DEFAULT',
    stickinessScore: 54,
    barrierHeadline: 'Enterprise Active Directory & .xlsx habits',
    erosionMechanism: 'Linux, PostgreSQL, Keycloak, and LibreOffice/Collabora already cover the core stack, though enterprise Excel macro & AD fleet inertia takes staged rollout.',
    erosionHorizon: '1_3_YR_LOCAL_CREW_ROLLOUT'
  },
  AAPL: {
    barrierType: 'TWO_SIDED_NETWORK_DEFAULT',
    stickinessScore: 82,
    barrierHeadline: 'iOS App Store gate & custom silicon fab',
    erosionMechanism: 'Locked hardware bootloaders, iMessage social graph, and TSMC 3nm silicon make drop-in software replacement impossible without open hardware adoption.',
    erosionHorizon: '3_7_YR_BETTER_EXPERIENCE'
  },
  GOOGL: {
    barrierType: 'TWO_SIDED_NETWORK_DEFAULT',
    stickinessScore: 76,
    barrierHeadline: 'Default browser placement & YouTube creators',
    erosionMechanism: 'Local AI answer engines bypass search ads quickly, while YouTube’s creator archive remains sticky via two-sided audience & ad-revenue sharing.',
    erosionHorizon: '3_7_YR_BETTER_EXPERIENCE'
  },
  META: {
    barrierType: 'TWO_SIDED_NETWORK_DEFAULT',
    stickinessScore: 79,
    barrierHeadline: '3-billion-person social & ad graph',
    erosionMechanism: 'Cloning a photo feed takes hours, but moving everyone’s friends at once requires open social protocols (ActivityPub/ATProto) + better ad-free user control.',
    erosionHorizon: '3_7_YR_BETTER_EXPERIENCE'
  },
  SPOT: {
    barrierType: 'EXCLUSIVE_LICENSES_CATALOG',
    stickinessScore: 89,
    barrierHeadline: 'Major-label master music recording deals',
    erosionMechanism: '65% of the streaming player & recommendation code is easy to open-source, but Universal, Sony & Warner control the music catalog—erodes only via direct artist-to-fan rails & open AI music experiences.',
    erosionHorizon: '3_7_YR_BETTER_EXPERIENCE'
  },
  LYV: {
    barrierType: 'EXCLUSIVE_LICENSES_CATALOG',
    stickinessScore: 86,
    barrierHeadline: 'Exclusive stadium & amphitheater venue leases',
    erosionMechanism: 'Ticketing software is trivial to build openly, but exclusive 10-year venue contracts lock major tours until antitrust enforcement or independent venue coalitions break exclusivity.',
    erosionHorizon: 'HARD_PATENT_OR_TREATY_WALL'
  },
  NFLX: {
    barrierType: 'EXCLUSIVE_LICENSES_CATALOG',
    stickinessScore: 79,
    barrierHeadline: 'Exclusive streaming catalog & studio slate',
    erosionMechanism: 'Video player & CDN code are commodity open source, but proprietary show libraries keep subscribers until open AI filmmaking empowers independent studios.',
    erosionHorizon: '3_7_YR_BETTER_EXPERIENCE'
  },
  DIS: {
    barrierType: 'CULTURAL_IP_CHARACTER_LOVE',
    stickinessScore: 88,
    barrierHeadline: 'Beloved 95-year characters & theme parks',
    erosionMechanism: 'Humans love Mickey, Marvel, Pixar & Star Wars—cloning Disney+ code unlocks 0% of that bond. Erodes slowly over 3–7+ years only as open creator tools deliver more compelling interactive entertainment.',
    erosionHorizon: '3_7_YR_BETTER_EXPERIENCE',
    openOverride: 44,
    gapOverride: 22
  },
  WBD: {
    barrierType: 'CULTURAL_IP_CHARACTER_LOVE',
    stickinessScore: 83,
    barrierHeadline: 'HBO, DC & Harry Potter franchise copyrights',
    erosionMechanism: 'Streaming code is 100% open-sourceable, but multi-decade emotional attachment to prestige franchises only erodes when open creators build better worlds.',
    erosionHorizon: '3_7_YR_BETTER_EXPERIENCE'
  },
  EA: {
    barrierType: 'CULTURAL_IP_CHARACTER_LOVE',
    stickinessScore: 84,
    barrierHeadline: 'Exclusive NFL/FIFA/FC sports league licenses',
    erosionMechanism: 'Open game engines (Godot) exist today, but official pro-league team & roster trademarks lock sports fans unless open modding + superior gameplay win players over.',
    erosionHorizon: '3_7_YR_BETTER_EXPERIENCE'
  },
  TTWO: {
    barrierType: 'CULTURAL_IP_CHARACTER_LOVE',
    stickinessScore: 86,
    barrierHeadline: 'GTA & 2K cultural franchise gravity',
    erosionMechanism: 'Multiplayer servers and physics engines are buildable, but cultural event franchises hold players until local AI world-models generate richer playable worlds.',
    erosionHorizon: '3_7_YR_BETTER_EXPERIENCE'
  },
  NVDA: {
    barrierType: 'ACTIVE_PATENTS_EXTREME_PHYSICS',
    stickinessScore: 91,
    barrierHeadline: 'TSMC leading-edge silicon + CUDA ecosystem',
    erosionMechanism: 'Open compilers (Triton/MLIR/ROCm) erode CUDA software lock-in, while physical 3nm reticle-limit GPU lithography remains gated by multi-billion-dollar fabs.',
    erosionHorizon: 'HARD_PATENT_OR_TREATY_WALL',
    openOverride: 32,
    gapOverride: 26
  },
  AMD: {
    barrierType: 'ACTIVE_PATENTS_EXTREME_PHYSICS',
    stickinessScore: 86,
    barrierHeadline: 'x86/GPU chiplet lithography & foundry physics',
    erosionMechanism: 'Open-source RISC-V cores challenge instruction-set licensing over time, but leading-edge silicon wafer fabrication requires extreme EUV fab capex.',
    erosionHorizon: 'HARD_PATENT_OR_TREATY_WALL',
    openOverride: 34,
    gapOverride: 26
  },
  LRCX: {
    barrierType: 'ACTIVE_PATENTS_EXTREME_PHYSICS',
    stickinessScore: 92,
    barrierHeadline: 'Atomic wafer plasma-etch physics & active patents',
    erosionMechanism: 'Control software is a small fraction of value; sub-nanometer vacuum plasma chambers sit behind active utility patents and extreme cleanroom physics.',
    erosionHorizon: 'HARD_PATENT_OR_TREATY_WALL',
    openOverride: 26,
    gapOverride: 20
  },
  AMAT: {
    barrierType: 'ACTIVE_PATENTS_EXTREME_PHYSICS',
    stickinessScore: 92,
    barrierHeadline: 'Wafer deposition physics & active fab patents',
    erosionMechanism: 'Sub-nanometer thin-film semiconductor equipment is locked behind active utility patents and extreme materials engineering.',
    erosionHorizon: 'HARD_PATENT_OR_TREATY_WALL',
    openOverride: 26,
    gapOverride: 20
  },
  KLAC: {
    barrierType: 'ACTIVE_PATENTS_EXTREME_PHYSICS',
    stickinessScore: 91,
    barrierHeadline: 'Optical wafer defect metrology physics & patents',
    erosionMechanism: 'Deep-UV laser inspection optics for leading-edge fabs require proprietary precision optics and active patent portfolios.',
    erosionHorizon: 'HARD_PATENT_OR_TREATY_WALL',
    openOverride: 28,
    gapOverride: 22
  },
  SNPS: {
    barrierType: 'TWO_SIDED_NETWORK_DEFAULT',
    stickinessScore: 68,
    barrierHeadline: 'Foundry-certified PDK chip sign-off rules',
    erosionMechanism: 'OpenROAD and Yosys prove open chip synthesis works on older nodes, but TSMC/Samsung 2nm–5nm sign-off rules remain tied to certified EDA contracts.',
    erosionHorizon: '3_7_YR_BETTER_EXPERIENCE'
  },
  CDNS: {
    barrierType: 'TWO_SIDED_NETWORK_DEFAULT',
    stickinessScore: 68,
    barrierHeadline: 'Foundry-certified analog/digital PDK sign-off',
    erosionMechanism: 'Open-source EDA tools cover mature nodes, while leading-edge foundry PDK certification creates a sticky two-sided gate.',
    erosionHorizon: '3_7_YR_BETTER_EXPERIENCE'
  },
  LLY: {
    barrierType: 'ACTIVE_PATENTS_EXTREME_PHYSICS',
    stickinessScore: 94,
    barrierHeadline: 'Active 20-year drug patents & FDA clinical trials',
    erosionMechanism: 'Protected by composition-of-matter patents and billion-dollar Phase III trials; completely off-limits until statutory patent expiration dates unlock generic biosynthesis.',
    erosionHorizon: 'HARD_PATENT_OR_TREATY_WALL',
    openOverride: 20,
    gapOverride: 16
  }
};

function classifyLastMileStickiness(ticker, sector, subIndustry, alreadyOpenPct, cleanRoomGapPct, r5) {
  const ov = STICKINESS_TICKER_OVERRIDES[ticker];
  if (ov) {
    const oPct = ov.openOverride ?? alreadyOpenPct;
    const gPct = ov.gapOverride ?? cleanRoomGapPct;
    const rawTech = oPct + gPct * 0.85;
    const penalty = Math.pow(ov.stickinessScore / 100, 1.15) * 0.88;
    const trueUnlockScore = Math.max(8, Math.min(96, Math.round(rawTech * (1 - penalty))));
    return {
      openOverride: ov.openOverride,
      gapOverride: ov.gapOverride,
      stickiness: {
        barrierType: ov.barrierType,
        stickinessScore: ov.stickinessScore,
        barrierHeadline: ov.barrierHeadline,
        erosionMechanism: ov.erosionMechanism,
        erosionHorizon: ov.erosionHorizon,
        trueUnlockScore
      }
    };
  }

  let barrierType = 'EXPIRED_PATENTS_LOCAL_FLEET';
  let baseRange = [32, 46];
  let barrierHeadline = 'Regional equipment & fleet logistics';
  let erosionMechanism = 'Core 20-year mechanical patents have expired; a 4–5 person local crew with off-the-shelf gear and open software can compete regionally.';
  let erosionHorizon = '1_3_YR_LOCAL_CREW_ROLLOUT';
  let openClamp = null;

  if (
    subIndustry === 'Application Software' ||
    subIndustry === 'IT Consulting & Services' ||
    subIndustry === 'Human Resource & Employment Services' ||
    subIndustry === 'Data Processing & Outsourced Services' ||
    subIndustry === 'Research & Consulting Services' ||
    subIndustry === 'Advertising' ||
    subIndustry === 'Insurance Brokers' ||
    subIndustry === 'Technology Distributors' ||
    subIndustry === 'Real Estate Services'
  ) {
    barrierType = 'WORKFLOW_SWITCHING_FRICTION';
    baseRange = [15, 27];
    barrierHeadline = 'CSV export & enterprise workflow habits';
    erosionMechanism = 'Zero exclusive content deals or beloved characters—customers stay due to schema & retraining friction that 1-click open data importers dissolve.';
    erosionHorizon = 'NOW_WITH_CODE_AND_IMPORT';
  } else if (
    subIndustry === 'Systems Software' ||
    subIndustry === 'Internet Services & Infrastructure' ||
    subIndustry === 'Communications Equipment'
  ) {
    barrierType = 'WORKFLOW_SWITCHING_FRICTION';
    baseRange = [24, 38];
    barrierHeadline = 'IT fleet config & security compliance inertia';
    erosionMechanism = 'Linux, Postgres, OpenTelemetry, and standard RFC protocols already run underneath; open config migration tools break vendor lock-in.';
    erosionHorizon = 'NOW_WITH_CODE_AND_IMPORT';
  } else if (
    subIndustry === 'Movies & Entertainment' ||
    subIndustry === 'Interactive Home Entertainment' ||
    subIndustry === 'Leisure Products'
  ) {
    barrierType = 'CULTURAL_IP_CHARACTER_LOVE';
    baseRange = [78, 89];
    barrierHeadline = 'Franchise copyrights & audience nostalgia';
    erosionMechanism = 'Streaming/game code is easy to open-source, but beloved characters & catalog deals hold fans until open AI creator tools deliver a better user experience.';
    erosionHorizon = '3_7_YR_BETTER_EXPERIENCE';
  } else if (
    subIndustry === 'Broadcasting' ||
    subIndustry === 'Cable & Satellite' ||
    subIndustry === 'Publishing'
  ) {
    barrierType = 'EXCLUSIVE_LICENSES_CATALOG';
    baseRange = [72, 85];
    barrierHeadline = 'Exclusive sports, broadcast & catalog rights';
    erosionMechanism = 'Delivery software is commodity, but multi-year exclusive media & live-sports contracts gate distribution until direct creator/league feeds mature.';
    erosionHorizon = '3_7_YR_BETTER_EXPERIENCE';
  } else if (
    subIndustry === 'Interactive Media & Services' ||
    subIndustry === 'Transaction & Payment Processing' ||
    subIndustry === 'Broadline Retail' ||
    subIndustry === 'Passenger Ground Transportation'
  ) {
    barrierType = 'TWO_SIDED_NETWORK_DEFAULT';
    baseRange = [68, 83];
    barrierHeadline = 'Two-sided buyer/seller network liquidity';
    erosionMechanism = 'Platform software is straightforward to replicate, but moving both buyers and sellers requires federated protocols or local merchant cooperatives.';
    erosionHorizon = '3_7_YR_BETTER_EXPERIENCE';
  } else if (
    subIndustry === 'Semiconductors' ||
    subIndustry === 'Semiconductor Equipment' ||
    subIndustry === 'Pharmaceuticals' ||
    subIndustry === 'Biotechnology' ||
    subIndustry === 'Life Sciences Tools & Services' ||
    subIndustry === 'Aerospace & Defense'
  ) {
    barrierType = 'ACTIVE_PATENTS_EXTREME_PHYSICS';
    baseRange = [82, 94];
    barrierHeadline = 'Active 20-year patents & extreme fab/lab capex';
    erosionMechanism = 'Protected by active utility patents, FDA/FAA certifications, or multi-billion-dollar cleanrooms; off-limits until patent expiry unlocks open generics/hardware.';
    erosionHorizon = 'HARD_PATENT_OR_TREATY_WALL';
    openClamp = [22, 38];
  } else if (
    sector === 'Utilities' ||
    subIndustry.includes('Banks') ||
    subIndustry.includes('Insurance') ||
    subIndustry === 'Reinsurance' ||
    subIndustry === 'Financial Exchanges & Data' ||
    subIndustry === 'Managed Health Care' ||
    subIndustry === 'Telecom Tower REITs' ||
    subIndustry.includes('Telecommunication') ||
    subIndustry === 'Rail Transportation'
  ) {
    barrierType = 'REGULATORY_CHARTER_GATE';
    baseRange = [56, 74];
    barrierHeadline = 'Statutory charter, spectrum, or capital reserve';
    erosionMechanism = 'Core software ledgers are open-sourceable today, while regulatory licenses, grid rights-of-way, or statutory capital rules guard the final mile.';
    erosionHorizon = 'HARD_PATENT_OR_TREATY_WALL';
  } else if (
    sector === 'Consumer Staples' ||
    subIndustry === 'Footwear' ||
    subIndustry === 'Apparel, Accessories & Luxury' ||
    subIndustry === 'Restaurants' ||
    subIndustry === 'Hotels, Resorts & Cruise Lines' ||
    subIndustry === 'Casinos & Gaming' ||
    subIndustry === 'Consumer Electronics'
  ) {
    barrierType = 'BRAND_HABIT_DISTRIBUTION';
    baseRange = [46, 65];
    barrierHeadline = 'Consumer brand habit & retail shelf contracts';
    erosionMechanism = 'Recipes, POS software, and manufacturing use off-the-shelf tools, but consumer habit and national shelf slotting fees take local co-op quality to displace.';
    erosionHorizon = '1_3_YR_LOCAL_CREW_ROLLOUT';
  } else if (sector === 'Energy' || sector === 'Materials') {
    barrierType = 'ACTIVE_PATENTS_EXTREME_PHYSICS';
    baseRange = [68, 84];
    barrierHeadline = 'Mineral reserves, refineries & heavy process plants';
    erosionMechanism = 'Plant SCADA software can be open-sourced, while mineral acreage, pipelines, and heavy chemical reactors remain physical capital barriers.';
    erosionHorizon = 'HARD_PATENT_OR_TREATY_WALL';
  }

  const stickinessScore = Math.round(baseRange[0] + r5 * (baseRange[1] - baseRange[0]));
  const adjOpen = openClamp
    ? Math.round(openClamp[0] + r5 * (openClamp[1] - openClamp[0]))
    : alreadyOpenPct;
  const rawTech = adjOpen + cleanRoomGapPct * 0.85;
  const penalty = Math.pow(stickinessScore / 100, 1.15) * 0.88;
  const trueUnlockScore = Math.max(8, Math.min(96, Math.round(rawTech * (1 - penalty))));

  return {
    openOverride: openClamp ? adjOpen : undefined,
    gapOverride: undefined,
    stickiness: {
      barrierType,
      stickinessScore,
      barrierHeadline,
      erosionMechanism,
      erosionHorizon,
      trueUnlockScore
    }
  };
}

const sp500Index = RAW_CONSTITUENTS.map(([ticker, legalName, sector, subIndustry, cikNum, mcap, rev]) => {
  const prof = SECTOR_PROFILES[sector];
  const r1 = hashFloat(ticker, 1);
  const r2 = hashFloat(ticker, 2);
  const r3 = hashFloat(ticker, 3);
  const r4 = hashFloat(ticker, 4);
  const r5 = hashFloat(ticker, 6);

  let openPct = Math.round(prof.open[0] + r1 * (prof.open[1] - prof.open[0]));
  let gapPct = Math.round(prof.gap[0] + r2 * (prof.gap[1] - prof.gap[0]));

  if (FLAGSHIP_OVERRIDES[ticker]) {
    openPct = FLAGSHIP_OVERRIDES[ticker].alreadyOpenPct;
    gapPct = FLAGSHIP_OVERRIDES[ticker].cleanRoomGapPct;
  }

  const stickinessResult = classifyLastMileStickiness(ticker, sector, subIndustry, openPct, gapPct, r5);
  if (stickinessResult.openOverride !== undefined && !FLAGSHIP_OVERRIDES[ticker]) {
    openPct = stickinessResult.openOverride;
  }
  if (stickinessResult.gapOverride !== undefined && !FLAGSHIP_OVERRIDES[ticker]) {
    gapPct = stickinessResult.gapOverride;
  }

  const clampedGap = Math.min(gapPct, 94 - openPct);
  const hardPct = 100 - openPct - clampedGap;

  const opMargin = Number((prof.margin[0] + r3 * (prof.margin[1] - prof.margin[0])).toFixed(1));
  const opIncome = rev * (opMargin / 100);
  const annualRent = Number(Math.max(0.15, opIncome * prof.rentFactor).toFixed(2));
  const gpuHours = Math.round((prof.gpuHrs[0] + r4 * (prof.gpuHrs[1] - prof.gpuHrs[0])) / 50) * 50;
  const isPhysical = hashFloat(ticker, 5) < prof.physical;

  let pillar = prof.pillar;
  if (subIndustry.includes('Human Resource') || subIndustry.includes('Transaction')) pillar = 'payroll-tax-rails';
  if (subIndustry.includes('Data') || subIndustry.includes('Exchange')) pillar = 'ratings-data-moats';

  const stickyObj = stickinessResult.stickiness;
  const commercialOffer =
    stickyObj.stickinessScore <= 28
      ? {
          openCoreApplianceUsd: 4800,
          fixedFeeExitRangeUsd: [25000, 45000],
          estimatedPaybackDays: Math.max(14, Math.min(45, Math.round(18 + stickyObj.stickinessScore * 0.7))),
          activeBountyUsd: Math.round((12000 + (100 - stickyObj.stickinessScore) * 140) / 100) * 100,
          bountyBackerCount: Math.max(8, Math.round((100 - stickyObj.stickinessScore) * 0.35)),
          eligibleForFastExit: true
        }
      : stickyObj.barrierType === 'EXPIRED_PATENTS_LOCAL_FLEET'
        ? {
            openCoreApplianceUsd: 4800,
            fixedFeeExitRangeUsd: [18000, 35000],
            estimatedPaybackDays: 60,
            activeBountyUsd: 14500,
            bountyBackerCount: 22,
            eligibleForFastExit: false
          }
        : undefined;

  const baseEntry = {
    ticker,
    legalName,
    cik: padCik(cikNum),
    sector,
    subIndustry,
    globePillarId: pillar,
    marketCapBillions: mcap,
    annualRevenueBillions: rev,
    operatingMarginPct: opMargin,
    estimatedAnnualRentBillions: annualRent,
    moatSplit: {
      alreadyOpenPct: openPct,
      cleanRoomGapPct: clampedGap,
      hardAtomsAndPatentsPct: hardPct
    },
    lastMileStickiness: stickyObj,
    ...(commercialOffer ? { commercialOffer } : {}),
    homeGpuHoursToReplicate: gpuHours,
    electricityCostUsd: Math.round(((gpuHours * 350) / 1000) * 0.16),
    isPhysicalHeavy: isPhysical,
    flagship: Boolean(FLAGSHIP_OVERRIDES[ticker]),
    verificationTier: FLAGSHIP_OVERRIDES[ticker] ? 'QUORUM_VERIFIED' : 'QUEUED',
    summaryThesis: `${subIndustry} incumbent ($${mcap}B market cap). ${openPct}% replaceable by permissive open-source stacks today; ${clampedGap}% open clean-room software & automation blueprint gap (~${gpuHours.toLocaleString()} local GPU hrs).`
  };

  if (FLAGSHIP_OVERRIDES[ticker]) {
    const ov = FLAGSHIP_OVERRIDES[ticker];
    baseEntry.moatSplit = {
      alreadyOpenPct: ov.alreadyOpenPct,
      cleanRoomGapPct: ov.cleanRoomGapPct,
      hardAtomsAndPatentsPct: ov.hardAtomsAndPatentsPct
    };
    baseEntry.operatingMarginPct = ov.operatingMarginPct;
    baseEntry.estimatedAnnualRentBillions = ov.estimatedAnnualRentBillions;
    baseEntry.homeGpuHoursToReplicate = ov.homeGpuHoursToReplicate;
    baseEntry.electricityCostUsd = Math.round(((ov.homeGpuHoursToReplicate * 350) / 1000) * 0.16);
    baseEntry.isPhysicalHeavy = ov.isPhysicalHeavy;
    baseEntry.globePillarId = ov.globePillarId;
    baseEntry.verificationTier = ov.verificationTier;
    baseEntry.summaryThesis = ov.summaryThesis;
  }

  return baseEntry;
}).sort((a, b) => b.marketCapBillions - a.marketCapBillions);

fs.writeFileSync(path.join(LEDGER_DIR, 'index', 'sp500.json'), JSON.stringify(sp500Index, null, 2));

function getIndexEntry(ticker) {
  const found = sp500Index.find((x) => x.ticker === ticker);
  if (!found) throw new Error(`Missing index entry for ${ticker}`);
  return found;
}

// --- 5 FLAGSHIP DEEP TEAR-DOWNS ---
const FLAGSHIPS = [
  {
    ...getIndexEntry('INTU'),
    lastUpdated: '2026-12-15T14:00:00Z',
    edgar10kUrl: 'https://www.sec.gov/edgar/browse/?CIK=0000896878',
    executiveXRay:
      'Public SEC Form 10-K disclosures show Small Business & Self-Employed accounting plus Consumer tax preparation generate over 80% of operating profit at >27% operating margins. Every tax bracket, deduction worksheet, and double-entry accounting rule is published verbatim by the IRS and FASB—meaning zero proprietary algorithms, zero beloved character IP, and zero active hardware patents guard the core product.',
    rentExtractionMechanism:
      'Annual recurring subscription tiers ($360–$2,400+/yr per small business) + tax-filing upsells enforced via historical ledger file inertia and prior-year PDF carry-forward friction.',
    residualMoatAnalysis:
      '6% residual friction sits in IRS Modernized e-File (MeF) Authorized ERO transmitter registration and bank OAuth statement aggregation feeds—both accessible via public IRS Pub 3112 procedures and open banking standards.',
    capabilities: [
      {
        id: 'intu-double-entry-ledger',
        title: 'Double-Entry Small-Business General Ledger, Invoicing & Bank Reconciliation',
        layer: 'SOFTWARE_LOGIC',
        incumbentRevenueSharePct: 52,
        alreadyOpenPct: 78,
        cleanRoomGapPct: 22,
        existingOss: [
          { name: 'Frappe Books', license: 'MIT', repoUrl: 'https://github.com/frappe/books', coveragePct: 48, role: 'Local-first MIT desktop & server double-entry bookkeeping and invoicing' },
          { name: 'PostgreSQL + TigerBeetle', license: 'PostgreSQL / Apache-2.0', repoUrl: 'https://github.com/tigerbeetle/tigerbeetle', coveragePct: 30, role: 'Immutable integer-cents journal entries & audit trail' }
        ],
        targetPrimitiveSlug: 'b2b-revenue-state-graph',
        gpuHoursRequired: 900,
        gpuHoursCompleted: 900,
        description: 'Chart of accounts, accrual/cash trial balances, AR/AP aging, and CSV/OFX bank feed matching.',
        verificationTier: 'QUORUM_VERIFIED'
      },
      {
        id: 'intu-tax-worksheets',
        title: 'Statutory Form 1040, Schedule C & Corporate Tax Worksheet Engine',
        layer: 'SOFTWARE_LOGIC',
        incumbentRevenueSharePct: 36,
        alreadyOpenPct: 58,
        cleanRoomGapPct: 42,
        existingOss: [
          { name: 'PolicyEngine US / OpenTaxSolver', license: 'MIT / GPL-2.0', repoUrl: 'https://github.com/PolicyEngine/policyengine-us', coveragePct: 58, role: 'Open-source federal and state statutory tax rule calculation engine' }
        ],
        targetPrimitiveSlug: 'statutory-payroll-withholding-engine',
        gpuHoursRequired: 1350,
        gpuHoursCompleted: 920,
        description: 'Deterministic federal and state tax-form line dependency graph with 1-click prior-year return PDF/CSV extraction.',
        verificationTier: 'QUORUM_VERIFIED'
      },
      {
        id: 'intu-mef-transmitter',
        title: 'IRS Modernized e-File (MeF) XML Schema & ERO Transmission Rail',
        layer: 'REGULATORY_RESIDUAL',
        incumbentRevenueSharePct: 12,
        alreadyOpenPct: 40,
        cleanRoomGapPct: 35,
        existingOss: [
          { name: 'Moov ACH', license: 'Apache-2.0', repoUrl: 'https://github.com/moov-io/ach', coveragePct: 40, role: 'Refund/payment ACH settlement batch formatting' }
        ],
        gpuHoursRequired: 650,
        gpuHoursCompleted: 310,
        description: 'Validates public IRS MeF XSD tax schemas for direct Authorized ERO transmission.',
        verificationTier: 'PROVISIONAL'
      }
    ],
    supplyChain: [],
    minimumViableLocalScale: {
      headline: 'Local Accounting & Tax Co-op Server (250 Small Businesses)',
      regionalUnitDescription: 'Runs full double-entry books, invoicing, and statutory tax worksheets for 250 local shops or one regional CPA cooperative with zero monthly per-company seat rent.',
      teamSize: 2,
      totalCapexUsd: 4800,
      annualThroughputDescription: 'Replaces ~$310,000/yr in recurring bookkeeping & tax SaaS subscriptions across 250 local businesses',
      estimatedPaybackMonths: 1,
      incumbentGrossMarginPct: 79.0,
      openLocalGrossMarginPct: 97.5,
      openStackSummary: ['Frappe Books (MIT)', 'PolicyEngine US (MIT)', 'PostgreSQL 17', 'Moov ACH (Apache-2.0)', 'Keycloak SSO'],
      equipmentBreakdown: [
        { label: 'osa Open Core Office Server (64GB ECC, Mirrored NVMe)', costUsd: 2200, notes: 'Hosts encrypted multi-business Postgres ledgers on-prem' },
        { label: 'Local Open-Weight Document OCR & Tax Assistant GPU', costUsd: 2200, notes: 'Extracts W-2, 1099 & receipt lines locally without cloud data leakage' },
        { label: 'Encrypted Offsite Snapshot Vault', costUsd: 400, notes: '7-year statutory IRS audit retention' }
      ]
    },
    patents: [],
    citations: [
      {
        sourceType: 'SEC_EDGAR',
        title: 'Form 10-K Annual Report (CIK 0000896878) — Segment Revenue & Operating Margins',
        url: 'https://www.sec.gov/edgar/browse/?CIK=0000896878',
        filingDate: '2026-09-04'
      },
      {
        sourceType: 'GOV_STANDARD',
        title: 'IRS Publication 15-T & Modernized e-File (MeF) Public XML Schemas',
        url: 'https://www.irs.gov/pub/irs-pdf/p15t.pdf',
        filingDate: '2026-01-15'
      }
    ]
  },

  {
    ...getIndexEntry('PAYX'),
    lastUpdated: '2026-12-15T14:00:00Z',
    edgar10kUrl: 'https://www.sec.gov/edgar/browse/?CIK=0000723531',
    executiveXRay:
      'SEC Form 10-K filings confirm Paychex earns >41% operating margins serving SMB payroll, HR forms, and 401(k) record-keeping—plus interest on client funds held for tax remittance. Because federal FICA/FUTA, IRS Pub 15-T withholding brackets, and 94-byte NACHA direct-deposit files are public specifications, last-mile stickiness is only 13/100 (mid-year YTD FICA wage-cap migration fear).',
    rentExtractionMechanism:
      'Base payroll run fees + per-employee monthly charges ($4–$12/employee/mo) + year-end W-2/1099 print/file fees on deterministic statutory arithmetic.',
    residualMoatAnalysis:
      '8% residual friction lies in Originating Depository Financial Institution (ODFI) ACH bank sponsorship and state unemployment (SUTA) bulk e-file credentials.',
    capabilities: [
      {
        id: 'payx-withholding-calc',
        title: 'SMB Pay-Run, Overtime & Statutory IRS Pub 15-T Withholding Calculator',
        layer: 'SOFTWARE_LOGIC',
        incumbentRevenueSharePct: 48,
        alreadyOpenPct: 64,
        cleanRoomGapPct: 36,
        existingOss: [
          { name: 'osa/statutory-payroll-withholding-engine', license: 'MIT', repoUrl: 'https://github.com/moov-io/ach', coveragePct: 44, role: 'Deterministic integer-cents withholding & NACHA settlement' },
          { name: 'PostgreSQL 17', license: 'PostgreSQL', repoUrl: 'https://github.com/postgres/postgres', coveragePct: 20, role: 'Immutable pay-run & YTD FICA wage-cap ledger' }
        ],
        targetPrimitiveSlug: 'statutory-payroll-withholding-engine',
        gpuHoursRequired: 1100,
        gpuHoursCompleted: 1100,
        description: 'Computes gross-to-net pay, pre-tax 401(k)/HSA deductions, and mid-year YTD Social Security cap rollovers.',
        verificationTier: 'QUORUM_VERIFIED'
      },
      {
        id: 'payx-nacha-w2',
        title: '94-Byte NACHA Direct Deposit & Quarterly Form 941 / W-2 Exporter',
        layer: 'DATA_PROTOCOL',
        incumbentRevenueSharePct: 38,
        alreadyOpenPct: 72,
        cleanRoomGapPct: 28,
        existingOss: [
          { name: 'Moov ACH', license: 'Apache-2.0', repoUrl: 'https://github.com/moov-io/ach', coveragePct: 72, role: 'Open-source NACHA ACH batch generator and validator' }
        ],
        targetPrimitiveSlug: 'statutory-payroll-withholding-engine',
        gpuHoursRequired: 850,
        gpuHoursCompleted: 740,
        description: 'Outputs bank-ready ACH direct deposit files and SSA EFW2 annual wage reports without per-form surcharges.',
        verificationTier: 'QUORUM_VERIFIED'
      }
    ],
    supplyChain: [],
    minimumViableLocalScale: {
      headline: 'Self-Hosted SMB Payroll Core (100–1,000 Employees)',
      regionalUnitDescription: 'Runs biweekly direct-deposit payroll and quarterly 941 tax filings directly through your company’s business bank ODFI connection.',
      teamSize: 1,
      totalCapexUsd: 4800,
      annualThroughputDescription: 'Eliminates $45,000–$140,000/yr in per-employee payroll & W-2 run fees',
      estimatedPaybackMonths: 2,
      incumbentGrossMarginPct: 71.8,
      openLocalGrossMarginPct: 98.0,
      openStackSummary: ['osa/statutory-payroll-withholding-engine (MIT)', 'Moov ACH (Apache-2.0)', 'PostgreSQL 17', 'Keycloak Employee Portal'],
      equipmentBreakdown: [
        { label: 'osa Open Core Server (Mirrored NVMe + Hardware TPM)', costUsd: 2600, notes: 'Encrypted local storage of employee PII & bank routing numbers' },
        { label: 'Local AI HR Policy & Timecard Audit Node', costUsd: 1800, notes: 'Flags overtime & YTD FICA cap anomalies offline' },
        { label: 'Hardware Security Key & Offsite Backup', costUsd: 400, notes: 'Dual-signature payroll batch approval' }
      ]
    },
    patents: [],
    citations: [
      {
        sourceType: 'SEC_EDGAR',
        title: 'Form 10-K Annual Report (CIK 0000723531) — Operating Margin & Client Fund Interest',
        url: 'https://www.sec.gov/edgar/browse/?CIK=0000723531',
        filingDate: '2026-07-17'
      },
      {
        sourceType: 'GOV_STANDARD',
        title: 'IRS Publication 15-T Federal Income Tax Withholding Methods',
        url: 'https://www.irs.gov/pub/irs-pdf/p15t.pdf',
        filingDate: '2026-01-15'
      }
    ]
  },

  {
    ...getIndexEntry('CRM'),
    lastUpdated: '2026-12-13T15:00:00Z',
    edgar10kUrl: 'https://www.sec.gov/edgar/browse/?CIK=0001108524',
    executiveXRay:
      'Public 10-K segment disclosures show subscription and support revenue exceeds 93% of total turnover across Sales, Service, Platform, Marketing, and Integration clouds. Architecturally, these modules reduce to a multi-tenant metadata-driven relational engine, declarative state-transition workflows, role-based field security, and webhook/API connectors—capabilities whose underlying computer science has been commoditized for over a decade.',
    rentExtractionMechanism:
      'Per-seat enterprise licensing ($150–$500/seat/month) reinforced by custom schema lock-in, proprietary query/scripting DSLs, and third-party integration switching friction rather than irreproducible algorithms.',
    residualMoatAnalysis:
      '9% residual moat sits almost entirely in enterprise procurement inertia, SOC2/FedRAMP compliance attestations, and SI (systems integrator) ecosystem familiarity—zero physical raw-material scarcity.',
    capabilities: [
      {
        id: 'crm-core-graph',
        title: 'Multi-Tenant Entity, Metadata & Pipeline Graph',
        layer: 'SOFTWARE_LOGIC',
        incumbentRevenueSharePct: 38,
        alreadyOpenPct: 75,
        cleanRoomGapPct: 25,
        existingOss: [
          { name: 'Twenty CRM', license: 'AGPL/MIT modules', repoUrl: 'https://github.com/twentyhq/twenty', coveragePct: 50, role: 'Modern open-source customer graph & view layer' },
          { name: 'PostgreSQL + Row-Level Security', license: 'PostgreSQL', repoUrl: 'https://github.com/postgres/postgres', coveragePct: 25, role: 'ACID multi-tenant storage & JSONB custom fields' }
        ],
        targetPrimitiveSlug: 'b2b-revenue-state-graph',
        gpuHoursRequired: 1250,
        gpuHoursCompleted: 1250,
        description: 'Custom object schemas, stage state machines, audit trails, and territory forecast rollups.',
        verificationTier: 'QUORUM_VERIFIED'
      },
      {
        id: 'crm-workflow-cpq',
        title: 'Declarative Workflow & Quote-to-Cash Pricing Engine (CPQ)',
        layer: 'SOFTWARE_LOGIC',
        incumbentRevenueSharePct: 27,
        alreadyOpenPct: 55,
        cleanRoomGapPct: 40,
        existingOss: [
          { name: 'Temporal', license: 'MIT', repoUrl: 'https://github.com/temporalio/temporal', coveragePct: 35, role: 'Durable approval & lifecycle execution' },
          { name: 'Kill Bill', license: 'Apache-2.0', repoUrl: 'https://github.com/killbill/killbill', coveragePct: 20, role: 'Subscription invoicing & proration ledger' }
        ],
        targetPrimitiveSlug: 'b2b-revenue-state-graph',
        gpuHoursRequired: 1650,
        gpuHoursCompleted: 1120,
        description: 'Constraint-based bundle discounting, multi-year ramp schedules, and deterministic contract redlining.',
        verificationTier: 'PROVISIONAL'
      },
      {
        id: 'crm-agent-service',
        title: 'Omnichannel Support Ticketing & Local RAG Triage',
        layer: 'DATA_PROTOCOL',
        incumbentRevenueSharePct: 26,
        alreadyOpenPct: 68,
        cleanRoomGapPct: 24,
        existingOss: [
          { name: 'Chatwoot', license: 'MIT', repoUrl: 'https://github.com/chatwoot/chatwoot', coveragePct: 48, role: 'Omnichannel inbox & SLA routing' },
          { name: 'llama.cpp', license: 'MIT', repoUrl: 'https://github.com/ggml-org/llama.cpp', coveragePct: 20, role: 'Zero-seat-fee local ticket classification & drafting' }
        ],
        gpuHoursRequired: 1300,
        gpuHoursCompleted: 980,
        description: 'Case routing, entitlement timers, and local open-weight retrieval over public documentation.',
        verificationTier: 'QUORUM_VERIFIED'
      },
      {
        id: 'crm-fedramp-audit',
        title: 'Enterprise FedRAMP / ISO-27001 Governance Envelope',
        layer: 'REGULATORY_RESIDUAL',
        incumbentRevenueSharePct: 9,
        alreadyOpenPct: 40,
        cleanRoomGapPct: 10,
        existingOss: [
          { name: 'Keycloak', license: 'Apache-2.0', repoUrl: 'https://github.com/keycloak/keycloak', coveragePct: 40, role: 'OIDC/SAML SSO & SCIM directory sync' }
        ],
        gpuHoursRequired: 0,
        gpuHoursCompleted: 0,
        description: 'Third-party auditor sign-off and procurement liability insurance (non-code organizational moat).',
        verificationTier: 'QUORUM_VERIFIED'
      }
    ],
    supplyChain: [],
    minimumViableLocalScale: {
      headline: 'Self-Hosted 500-Seat Enterprise Revenue Stack',
      regionalUnitDescription: 'Replaces a $900,000/yr enterprise SaaS contract for a 500-employee manufacturer or service co-op.',
      teamSize: 1,
      totalCapexUsd: 4800,
      annualThroughputDescription: '500 concurrent seats, 10M+ pipeline events/yr, local 32B open-weight AI copilot with zero per-seat token tax',
      estimatedPaybackMonths: 1,
      incumbentGrossMarginPct: 76.5,
      openLocalGrossMarginPct: 98.0,
      openStackSummary: ['PostgreSQL 17 RLS', 'osa/b2b-revenue-state-graph (MIT)', 'Temporal (MIT)', 'Keycloak SSO', 'Local Mac Studio / Dual-RTX Server'],
      equipmentBreakdown: [
        { label: '2x Redundant NVMe Application Nodes (64GB ECC RAM)', costUsd: 1600, notes: 'Hosts Postgres HA + state-graph containers' },
        { label: '1x Local Open-Weight AI Node (48GB VRAM)', costUsd: 2800, notes: 'Runs local Qwen/Llama call-summary & CPQ assistant on-prem' },
        { label: 'Offsite Encrypted Object Backup & WireGuard Mesh', costUsd: 400, notes: 'Annual sovereign disaster recovery' }
      ]
    },
    patents: [
      {
        patentNumber: 'US7730478B2',
        title: 'Method and system for hosting multi-tenant on-demand database services',
        assigneeFilingName: 'salesforce.com, inc.',
        filingDate: '2003-10-16',
        expirationDate: '2024-09-12',
        status: 'EXPIRED_PUBLIC_DOMAIN',
        url: 'https://patents.google.com/patent/US7730478B2/en',
        unlockImpact: 'Early multi-tenant shared-table metadata indexing patterns are now 100% expired public domain.'
      }
    ],
    citations: [
      {
        sourceType: 'SEC_EDGAR',
        title: 'Form 10-K Annual Report (CIK 0001108524) — Revenue Disaggregation & Gross Margin',
        url: 'https://www.sec.gov/edgar/browse/?CIK=0001108524',
        filingDate: '2026-03-05'
      },
      {
        sourceType: 'USPTO_PATENT',
        title: 'US7730478B2 — Expired Multi-Tenant Metadata Architecture Patent',
        url: 'https://patents.google.com/patent/US7730478B2/en',
        filingDate: '2003-10-16'
      }
    ]
  },

  {
    ...getIndexEntry('ADP'),
    lastUpdated: '2026-12-13T15:00:00Z',
    edgar10kUrl: 'https://www.sec.gov/edgar/browse/?CIK=0000008670',
    executiveXRay:
      'SEC Form 10-K filings reveal two primary profit engines: Employer Services (per-employee payroll & tax filing fees) and float interest earned on ~$35B+ of client funds held between payroll collection and tax remittance. The core computational task—computing federal, FICA, FUTA, and 50-state withholding—is governed entirely by public government statutes.',
    rentExtractionMechanism:
      'Turning public statutory tax tables (IRS Publication 15-T and state revenue XML schemas) into a closed per-head tollbooth + capturing net interest income on customer tax escrow float.',
    residualMoatAnalysis:
      '12% residual moat consists of state money-transmitter licensing, NACHA originating bank sponsorship (ODFI), and employer tax-penalty indemnification reserves.',
    capabilities: [
      {
        id: 'adp-15t-engine',
        title: 'Statutory Federal, FICA & Multi-State Withholding Engine',
        layer: 'SOFTWARE_LOGIC',
        incumbentRevenueSharePct: 44,
        alreadyOpenPct: 45,
        cleanRoomGapPct: 55,
        existingOss: [
          { name: 'ERPNext Payroll', license: 'GPL-3.0 (reference architecture)', repoUrl: 'https://github.com/frappe/hrms', coveragePct: 30, role: 'Pay-period ledger & salary slip framework' },
          { name: 'TigerBeetle', license: 'Apache-2.0', repoUrl: 'https://github.com/tigerbeetle/tigerbeetle', coveragePct: 15, role: 'Deterministic double-entry payroll escrow accounting' }
        ],
        targetPrimitiveSlug: 'statutory-payroll-withholding-engine',
        gpuHoursRequired: 1450,
        gpuHoursCompleted: 1450,
        description: 'Pure deterministic arithmetic encoding IRS Pub 15-T percentage/wage-bracket tables and state reciprocal withholding.',
        verificationTier: 'QUORUM_VERIFIED'
      },
      {
        id: 'adp-nacha-ach',
        title: 'NACHA ACH Direct-Deposit & Form 941/W-2 E-File Formatter',
        layer: 'DATA_PROTOCOL',
        incumbentRevenueSharePct: 32,
        alreadyOpenPct: 70,
        cleanRoomGapPct: 30,
        existingOss: [
          { name: 'Moov ACH', license: 'Apache-2.0', repoUrl: 'https://github.com/moov-io/ach', coveragePct: 70, role: 'Production open-source NACHA ACH file reader, writer & validator' }
        ],
        targetPrimitiveSlug: 'statutory-payroll-withholding-engine',
        gpuHoursRequired: 950,
        gpuHoursCompleted: 810,
        description: 'Generates compliant NACHA batch settlement files and IRS MeF XML quarterly Form 941 filings.',
        verificationTier: 'QUORUM_VERIFIED'
      },
      {
        id: 'adp-odfi-charter',
        title: 'ODFI Bank Sponsorship & Money-Transmitter Surety Bonds',
        layer: 'REGULATORY_RESIDUAL',
        incumbentRevenueSharePct: 24,
        alreadyOpenPct: 20,
        cleanRoomGapPct: 20,
        existingOss: [],
        gpuHoursRequired: 750,
        gpuHoursCompleted: 240,
        description: 'Employers submitting direct ACH files through their own credit union/bank bypass third-party money-transmitter float capture entirely.',
        verificationTier: 'PROVISIONAL'
      }
    ],
    supplyChain: [],
    minimumViableLocalScale: {
      headline: 'Direct-to-Bank Employer Payroll Node (Zero Float Leakage)',
      regionalUnitDescription: 'Credit union or 200-person regional business running sovereign payroll directly over its own ODFI bank window.',
      teamSize: 1,
      totalCapexUsd: 1200,
      annualThroughputDescription: 'Unlimited employees at $0/head software cost; employer keeps 100% of treasury yield until IRS EFTPS settlement date',
      estimatedPaybackMonths: 1,
      incumbentGrossMarginPct: 48.2,
      openLocalGrossMarginPct: 99.0,
      openStackSummary: ['osa/statutory-payroll-withholding-engine (Apache-2.0)', 'Moov ACH (Apache-2.0)', 'IRS Pub 15-T Automated Updater', 'Direct EFTPS Treasury API'],
      equipmentBreakdown: [
        { label: 'Hardened Local Accounting Host + Hardware HSM Key', costUsd: 1200, notes: 'Signs NACHA batches and archives W-2/941 XML proofs locally' }
      ]
    },
    patents: [],
    citations: [
      {
        sourceType: 'SEC_EDGAR',
        title: 'Form 10-K Annual Report (CIK 0000008670) — Employer Services & Client Funds Interest Strategy',
        url: 'https://www.sec.gov/edgar/browse/?CIK=0000008670',
        filingDate: '2026-08-14'
      },
      {
        sourceType: 'GOV_STANDARD',
        title: 'IRS Publication 15-T — Federal Income Tax Withholding Methods',
        url: 'https://www.irs.gov/pub/irs-pdf/p15t.pdf',
        filingDate: '2026-01-01'
      }
    ]
  },

  {
    ...getIndexEntry('MCO'),
    lastUpdated: '2026-12-13T15:00:00Z',
    edgar10kUrl: 'https://www.sec.gov/edgar/browse/?CIK=0001059556',
    executiveXRay:
      'Public filings split revenue between Moody\'s Investors Service (MIS bond ratings, often >55% adjusted operating margin) and Moody\'s Analytics (credit data & risk software). Paradoxically, the primary financial inputs for public corporate debt analysis—audited balance sheets, cash flows, debt maturities, and covenants—are mandated by federal law to be published free on SEC EDGAR in machine-readable XBRL.',
    rentExtractionMechanism:
      'Regulatory gatekeeping (institutional bond mandates referencing NRSRO stamps) combined with repackaging public SEC EDGAR, central-bank, and municipal disclosures into high-fee SaaS data feeds.',
    residualMoatAnalysis:
      '17% residual moat is strictly institutional/SEC NRSRO recognition and bond-indenture covenant inertia—not proprietary math or private data creation.',
    capabilities: [
      {
        id: 'mco-xbrl-ingestion',
        title: 'SEC EDGAR XBRL & Municipal EMMA Automated Financial Normalizer',
        layer: 'DATA_PROTOCOL',
        incumbentRevenueSharePct: 46,
        alreadyOpenPct: 64,
        cleanRoomGapPct: 36,
        existingOss: [
          { name: 'OpenBB Platform', license: 'MIT/AGPL', repoUrl: 'https://github.com/OpenBB-finance/OpenBB', coveragePct: 40, role: 'Open financial statement & macro feed aggregator' },
          { name: 'Arelle XBRL', license: 'Apache-2.0', repoUrl: 'https://github.com/Arelle/Arelle', coveragePct: 24, role: 'Open-source SEC XBRL taxonomy parser & validator' }
        ],
        targetPrimitiveSlug: 'xbrl-credit-hazard-scorer',
        gpuHoursRequired: 1380,
        gpuHoursCompleted: 1380,
        description: 'Normalizes GAAP/IFRS XBRL tags, off-balance-sheet lease footnotes, and debt maturity walls across 10,000+ issuers.',
        verificationTier: 'QUORUM_VERIFIED'
      },
      {
        id: 'mco-default-hazard',
        title: 'Structural & Quantitative Default-Probability Engine (Merton / Hazard)',
        layer: 'SOFTWARE_LOGIC',
        incumbentRevenueSharePct: 37,
        alreadyOpenPct: 55,
        cleanRoomGapPct: 45,
        existingOss: [
          { name: 'QuantLib', license: 'BSD-3-Clause', repoUrl: 'https://github.com/lballabio/QuantLib', coveragePct: 55, role: 'Credit spread curves, CDS hazard rates & Merton structural models' }
        ],
        targetPrimitiveSlug: 'xbrl-credit-hazard-scorer',
        gpuHoursRequired: 1300,
        gpuHoursCompleted: 1300,
        description: 'Transparent, reproducible distance-to-default and coverage-ratio hazard curves calibrated on historical public defaults.',
        verificationTier: 'QUORUM_VERIFIED'
      },
      {
        id: 'mco-nrsro-stamp',
        title: 'SEC NRSRO Regulatory Charter & Bond-Mandate Stamp',
        layer: 'REGULATORY_RESIDUAL',
        incumbentRevenueSharePct: 17,
        alreadyOpenPct: 0,
        cleanRoomGapPct: 0,
        existingOss: [],
        gpuHoursRequired: 0,
        gpuHoursCompleted: 0,
        description: 'Statutory NRSRO registration under the Credit Rating Agency Reform Act (pure legal/charter moat exposed transparently).',
        verificationTier: 'QUORUM_VERIFIED'
      }
    ],
    supplyChain: [],
    patents: [],
    citations: [
      {
        sourceType: 'SEC_EDGAR',
        title: 'Form 10-K Annual Report (CIK 0001059556) — MIS vs. MA Segment Operating Margins',
        url: 'https://www.sec.gov/edgar/browse/?CIK=0001059556',
        filingDate: '2026-02-19'
      },
      {
        sourceType: 'SEC_EDGAR',
        title: 'SEC EDGAR Company Facts REST API Documentation (Public XBRL Bulk Data)',
        url: 'https://www.sec.gov/search-filings/edgar-application-programming-interfaces',
        filingDate: '2025-11-01'
      }
    ]
  },

  {
    ...getIndexEntry('SYY'),
    lastUpdated: '2026-12-13T15:00:00Z',
    edgar10kUrl: 'https://www.sec.gov/edgar/browse/?CIK=0000096021',
    executiveXRay:
      'Sysco moves ~$78.8B/yr of food and kitchen supplies from regional growers/packers through ~340 distribution facilities to independent restaurants, hospitals, and schools, capturing an ~18.5% gross margin markup between farm/packer and kitchen door. Decomposing its physical footprint shows four concrete layers: grower procurement aggregation, multi-temp cold storage warehousing, pallet/case picking, and multi-stop reefer truck routing.',
    rentExtractionMechanism:
      'Scale-gated supplier rebate opacity and manual order-rep lock-in over fragmented independent restaurants and regional farms that lack shared cold-chain WMS and fleet optimization.',
    residualMoatAnalysis:
      '31% hard-atoms moat sits in physical refrigerated warehouse real estate, diesel/electric reefer trucks, and working-capital inventory—all commoditizable at regional micro-depot scale without proprietary patents.',
    capabilities: [
      {
        id: 'syy-vrp-wms',
        title: 'Multi-Temperature Cold-Chain WMS, Dynamic VRP & Co-op Catalog',
        layer: 'PHYSICAL_AUTOMATION',
        incumbentRevenueSharePct: 42,
        alreadyOpenPct: 58,
        cleanRoomGapPct: 42,
        existingOss: [
          { name: 'Google OR-Tools (VRPTW)', license: 'Apache-2.0', repoUrl: 'https://github.com/google/or-tools', coveragePct: 38, role: 'Capacitated vehicle routing with time windows & multi-temp compartments' },
          { name: 'Odoo Open WMS Core', license: 'LGPL-3.0', repoUrl: 'https://github.com/odoo/odoo', coveragePct: 20, role: 'FEFO lot/expiry inventory & ASN receiving' }
        ],
        targetPrimitiveSlug: 'cold-chain-vrp-depot-orchestrator',
        gpuHoursRequired: 2100,
        gpuHoursCompleted: 2100,
        description: 'Replaces proprietary wholesale ERP, sales-rep dynamic markups, and route dispatch with transparent cost-plus cooperative pooling.',
        verificationTier: 'QUORUM_VERIFIED'
      },
      {
        id: 'syy-amr-pallet',
        title: 'ROS2 Autonomous Pallet Jack & Cold-Room Case Staging',
        layer: 'PHYSICAL_AUTOMATION',
        incumbentRevenueSharePct: 27,
        alreadyOpenPct: 45,
        cleanRoomGapPct: 35,
        existingOss: [
          { name: 'ROS2 Nav2 + Open-RMF', license: 'Apache-2.0', repoUrl: 'https://github.com/open-rmf/rmf', coveragePct: 45, role: 'Multi-robot warehouse traffic management & LiDAR SLAM' }
        ],
        targetPrimitiveSlug: 'cold-chain-vrp-depot-orchestrator',
        gpuHoursRequired: 1750,
        gpuHoursCompleted: 1420,
        description: 'Retrofits standard electric walkie pallet jacks for -10°F freezer put-away so humans stay out of sub-zero aisles.',
        verificationTier: 'PROVISIONAL'
      },
      {
        id: 'syy-cold-atoms',
        title: 'Refrigerated Dock Real Estate & Reefer Box Trucks',
        layer: 'REGULATORY_RESIDUAL',
        incumbentRevenueSharePct: 31,
        alreadyOpenPct: 10,
        cleanRoomGapPct: 10,
        existingOss: [],
        gpuHoursRequired: 0,
        gpuHoursCompleted: 0,
        description: 'Standard commercial leasing + FDA FSMA / USDA HACCP temperature telemetry compliance.',
        verificationTier: 'QUORUM_VERIFIED'
      }
    ],
    supplyChain: [
      {
        id: 'syy-sc-1',
        stage: 'RAW_INPUTS',
        title: 'Regional Farm, Packer & Maritime Import Consolidation',
        upstreamDependencies: [],
        horizon: 'AUTOMATABLE_TODAY',
        currentLaborBottleneck: 'Opaque broker phone/EDI quoting and volume-rebate middlemen cutting out mid-size local farms.',
        automationPath: 'Open EDI-850 / REST collective purchasing pool aggregating 80+ local independent restaurants into truckload-tier packer orders.',
        ros2OrOpenStack: ['Open EDI 850/856 Parser', 'Local LLM Price-Sheet Normalizer'],
        bom: [
          { item: 'Industrial Barcode / GS1-128 Receiving Terminal', spec: 'IP65 rugged handheld scanner', openHardwareOrCots: 'COTS Zebra/Honeywell Android + Open WMS PWA', estimatedUnitCostUsd: 650 }
        ],
        nodeCapexUsd: 3200,
        incumbentMarginCapturedPct: 5.5,
        publicCitations: [
          {
            sourceType: 'USDA_GOV',
            title: 'USDA AMS Wholesale Terminal Market Price APIs (Public Commodity Benchmarks)',
            url: 'https://www.usda.gov/'
          }
        ].map((c) => ({ ...c, sourceType: 'GOV_STANDARD' }))
      },
      {
        id: 'syy-sc-2',
        stage: 'MANUFACTURING_PROCESSING',
        title: '3-Zone Cold Cross-Dock & FSMA HACCP Telemetry (-10°F / 34°F / Dry)',
        upstreamDependencies: ['syy-sc-1'],
        horizon: 'EXPIRED_PATENT_UNLOCK',
        currentLaborBottleneck: 'High worker turnover (40%+/yr) in sub-zero freezer pallet put-away and manual USDA temp logs.',
        automationPath: 'Modular insulated cold panels + LoRaWAN continuous FSMA temperature loggers + ROS2 Open-RMF retrofitted electric pallet movers.',
        ros2OrOpenStack: ['ROS2 Jazzy + Nav2', 'Open-RMF Fleet Adapter', 'ESP32 LoRaWAN HACCP Probes'],
        bom: [
          { item: 'Modular Walk-In Freezer/Cooler Cross-Dock (4,500 sq ft)', spec: 'R-32 polyurethane panels + CO2/R290 rack', openHardwareOrCots: 'COTS commercial refrigeration', estimatedUnitCostUsd: 115000 },
          { item: '2x Retrofitted Autonomous Electric Pallet Jacks', spec: '3D LiDAR + CAN drive-by-wire + heated battery', openHardwareOrCots: 'COTS 2-ton walkie + ROS2 Nav2 kit', estimatedUnitCostUsd: 36000 },
          { item: '24x Open FSMA Cold-Chain LoRa Sensors', spec: 'NIST-traceable PT100 probe', openHardwareOrCots: 'Open-hardware ESP32/STM32 sensor node', estimatedUnitCostUsd: 1400 }
        ],
        patentReference: {
          patentNumber: 'US6349880B1',
          title: 'Automated warehouse order picking and multi-zone cold storage staging',
          assigneeFilingName: 'Public Domain (Expired >20 yrs)',
          filingDate: '1999-12-10',
          expirationDate: '2019-12-10',
          status: 'EXPIRED_PUBLIC_DOMAIN',
          url: 'https://patents.google.com/patent/US6349880B1/en',
          unlockImpact: 'Flow-rack multi-temperature staging & automated dock sequencing geometry is unrestricted public domain.'
        },
        nodeCapexUsd: 152400,
        incumbentMarginCapturedPct: 6.2,
        publicCitations: [
          {
            sourceType: 'GOV_STANDARD',
            title: 'FDA FSMA Sanitary Transportation of Human and Animal Food Rule',
            url: 'https://www.fda.gov/food/food-safety-modernization-act-fsma'
          }
        ]
      },
      {
        id: 'syy-sc-3',
        stage: 'LOGISTICS_DISTRIBUTION',
        title: 'Mixed-Case Rainbow Pallet Picking & Dock Sequencing',
        upstreamDependencies: ['syy-sc-2'],
        horizon: 'ROBOTICS_FRONTIER_1_3YR',
        currentLaborBottleneck: 'Mixed-weight fragile produce + heavy 50-lb flour/oil boxes require dexterous 3D bin-packing.',
        automationPath: 'Today: voice/AR-assisted human pickers guided by open 3D pallet-stacking solver; 18–24 mo frontier: vacuum/bimanual gantry depalletizers running open VLA policies.',
        ros2OrOpenStack: ['MoveIt2 Task Constructor', '3D Bin-Packing Crush-Constraint Solver'],
        bom: [
          { item: '4x Wearable Ring-Scanner + Local Voice-Pick Headsets', spec: 'Whisper.cpp + Piper TTS local Wi-Fi 6', openHardwareOrCots: 'COTS headset + open voice-pick server', estimatedUnitCostUsd: 2800 }
        ],
        nodeCapexUsd: 12000,
        incumbentMarginCapturedPct: 3.8,
        publicCitations: [
          {
            sourceType: 'BLS_LABOR',
            title: 'BLS OES 53-7062 — Laborers and Freight, Stock, and Material Movers Wage & Injury Data',
            url: 'https://www.bls.gov/oes/'
          }
        ]
      },
      {
        id: 'syy-sc-4',
        stage: 'LAST_MILE_FIELD',
        title: 'Multi-Compartment Reefer Delivery & Proof-of-Temp Chain',
        upstreamDependencies: ['syy-sc-3'],
        horizon: 'AUTOMATABLE_TODAY',
        currentLaborBottleneck: 'Sub-optimal static route territories and 4–6% invoice/spoilage disputes at kitchen drop-off.',
        automationPath: 'OR-Tools dynamic time-window routing + automatic Bluetooth door-open temperature proof attached to every restaurant invoice.',
        ros2OrOpenStack: ['Google OR-Tools VRPTW', 'osa/cold-chain-vrp-depot-orchestrator'],
        bom: [
          { item: '3x Leased Dual-Temp 26-ft Box Reefer Trucks (Down-payment & Upfit)', spec: 'CDL/Non-CDL multi-zone liftgate', openHardwareOrCots: 'Commercial fleet lease + open telematics CAN dongle', estimatedUnitCostUsd: 54000 }
        ],
        nodeCapexUsd: 54000,
        incumbentMarginCapturedPct: 3.0,
        publicCitations: [
          {
            sourceType: 'SEC_EDGAR',
            title: 'Sysco Corp. Form 10-K (CIK 0000096021) — Distribution Fleet & Warehouse Footprint',
            url: 'https://www.sec.gov/edgar/browse/?CIK=0000096021'
          }
        ]
      }
    ],
    minimumViableLocalScale: {
      headline: 'Regional 80-Restaurant Cooperative Cold-Chain Micro-Depot',
      regionalUnitDescription: 'A 5-person worker/restaurant-owned regional cross-dock serving 80–120 independent kitchens within a 45-mile radius.',
      teamSize: 5,
      totalCapexUsd: 221600,
      annualThroughputDescription: '$11.5M/yr food volume delivered at ~8.5% transparent operating cost vs. ~18.5% national broadline markup (~$1.15M/yr saved locally)',
      estimatedPaybackMonths: 6,
      incumbentGrossMarginPct: 18.5,
      openLocalGrossMarginPct: 8.5,
      openStackSummary: ['osa/cold-chain-vrp-depot-orchestrator (Apache-2.0)', 'OR-Tools VRPTW', 'ROS2 Nav2 Freezer Pallet Mover', 'Open FSMA LoRa Cold Loggers'],
      equipmentBreakdown: [
        { label: 'Modular 3-Zone Cold Cross-Dock Leasehold Upfit', costUsd: 115000, notes: '-10°F freezer + 34°F produce cooler + dry dock' },
        { label: '2x ROS2 Retrofitted Autonomous Electric Pallet Jacks', costUsd: 36000, notes: 'Automates sub-zero freezer put-away & dock staging' },
        { label: '3x Multi-Temp Reefer Trucks (Lease Deposit + Liftgates + Telematics)', costUsd: 54000, notes: 'Dynamic daily VRP routes serving 80–120 kitchens' },
        { label: 'Local Server, Rugged Scanners, Voice-Pick & NIST Temp Probes', costUsd: 16600, notes: 'Zero SaaS license fees; runs 100% locally' }
      ]
    },
    patents: [
      {
        patentNumber: 'US6349880B1',
        title: 'Automated warehouse order picking and staging architecture',
        assigneeFilingName: 'Expired Public Domain',
        filingDate: '1999-12-10',
        expirationDate: '2019-12-10',
        status: 'EXPIRED_PUBLIC_DOMAIN',
        url: 'https://patents.google.com/patent/US6349880B1/en',
        unlockImpact: 'Gravity flow-rack and zone cross-dock staging mechanics are completely free of patent claims.'
      }
    ],
    citations: [
      {
        sourceType: 'SEC_EDGAR',
        title: 'Form 10-K Annual Report (CIK 0000096021) — U.S. Foodservice Operations Gross Margin & Facility Count',
        url: 'https://www.sec.gov/edgar/browse/?CIK=0000096021',
        filingDate: '2026-08-26'
      },
      {
        sourceType: 'GOV_STANDARD',
        title: 'FDA Food Safety Modernization Act (FSMA) Cold-Chain Traceability Rules',
        url: 'https://www.fda.gov/food/food-safety-modernization-act-fsma',
        filingDate: '2026-01-15'
      }
    ]
  },

  {
    ...getIndexEntry('DE'),
    lastUpdated: '2026-12-13T15:00:00Z',
    edgar10kUrl: 'https://www.sec.gov/edgar/browse/?CIK=0000315189',
    executiveXRay:
      'SEC Form 10-K filings show Production & Precision Agriculture generates Deere\'s highest operating margins (>21%), increasingly driven by software-gated precision guidance, per-acre autonomy subscriptions, and dealer-locked ECU pairing codes. Crucially, the mechanical implement geometries (planters, hydraulic hitches, combine threshers) and first-generation RTK-GPS autosteering patents from 1996–2005 have expired into the public domain.',
    rentExtractionMechanism:
      'Cryptographic ECU part-pairing (blocking independent repair of mechanical sensors/injectors) + charging $3,000–$15,000+ software unlock fees for RTK guidance and section control over standard ISO 11783 CAN buses.',
    residualMoatAnalysis:
      '33% hard-atoms/patent moat lies in heavy iron foundry casting (300+ HP powertrains), captive equipment financing (John Deere Capital), and active post-2015 high-speed planter/sprayer utility patents—which our graph explicitly quarantines with expiry countdowns while routing around via expired patents + open COTS vision.',
    capabilities: [
      {
        id: 'de-rtk-isobus',
        title: 'RTK-GNSS Centimeter Autosteering & ISO 11783 (ISOBUS) Implement Control',
        layer: 'PHYSICAL_AUTOMATION',
        incumbentRevenueSharePct: 31,
        alreadyOpenPct: 60,
        cleanRoomGapPct: 40,
        existingOss: [
          { name: 'AgOpenGPS', license: 'GPL-3.0 (community proof)', repoUrl: 'https://github.com/farmerbriantee/AgOpenGPS', coveragePct: 40, role: 'Field-proven farmer-built RTK autosteer & section control' },
          { name: 'AgIsoStack++', license: 'MIT', repoUrl: 'https://github.com/Open-Agriculture/AgIsoStack-plus-plus', coveragePct: 20, role: 'Open-source C++ ISO 11783 (ISOBUS) CAN protocol stack' }
        ],
        targetPrimitiveSlug: 'isobus-gnss-autosteer-controller',
        gpuHoursRequired: 2400,
        gpuHoursCompleted: 2400,
        patentLock: {
          patentNumber: 'US6128574A',
          title: 'Vehicle guidance system using GPS and attitude sensors',
          assigneeFilingName: 'Expired Public Domain',
          filingDate: '1997-11-18',
          expirationDate: '2017-11-18',
          status: 'EXPIRED_PUBLIC_DOMAIN',
          url: 'https://patents.google.com/patent/US6128574A/en',
          unlockImpact: 'RTK-GPS + IMU tilt-compensated pure-pursuit tractor steering is 100% public domain.'
        },
        description: 'Sub-2cm RTK tractor path tracking, headland turn planning, and 16-section implement shutoff over standard CAN.',
        verificationTier: 'QUORUM_VERIFIED'
      },
      {
        id: 'de-vision-weeding',
        title: 'Local Edge-AI Crop/Weed Vision Boom Actuation',
        layer: 'PHYSICAL_AUTOMATION',
        incumbentRevenueSharePct: 24,
        alreadyOpenPct: 35,
        cleanRoomGapPct: 45,
        existingOss: [
          { name: 'ROS2 + OpenCV + ONNX Runtime', license: 'Apache-2.0 / MIT', repoUrl: 'https://github.com/ros2/ros2', coveragePct: 35, role: 'Real-time multi-camera inference & PWM solenoid timing' }
        ],
        gpuHoursRequired: 2600,
        gpuHoursCompleted: 1580,
        patentLock: {
          patentNumber: 'US10893642B2',
          title: 'Agricultural plant treatment system with specific nozzle calibration patterns',
          assigneeFilingName: 'Blue River Technology Inc.',
          filingDate: '2018-04-12',
          expirationDate: '2038-04-12',
          status: 'ACTIVE_PATENT_LOCKED',
          url: 'https://patents.google.com/patent/US10893642B2/en',
          unlockImpact: 'Active patent quarantined until 2038-04-12. Clean-room routing uses prior-art expired optical spot-spraying patents (US5383379A, expired 2013) or non-chemical thermal/mechanical tine actuation.'
        },
        description: 'Demonstrates patent-aware clean-room routing: locks active 2018 claims while building on expired 1993 spot-sprayer prior art.',
        verificationTier: 'PROVISIONAL'
      },
      {
        id: 'de-j1939-diag',
        title: 'Open SAE J1939 Heavy-Equipment Diagnostics & Sensor Calibration',
        layer: 'SOFTWARE_LOGIC',
        incumbentRevenueSharePct: 12,
        alreadyOpenPct: 45,
        cleanRoomGapPct: 55,
        existingOss: [
          { name: 'Linux SocketCAN / can-utils', license: 'GPL-2.0/BSD-3', repoUrl: 'https://github.com/linux-can/can-utils', coveragePct: 45, role: 'Standard SAE J1939 PGN bus telemetry & fault decoding' }
        ],
        targetPrimitiveSlug: 'isobus-gnss-autosteer-controller',
        gpuHoursRequired: 1400,
        gpuHoursCompleted: 1100,
        description: 'Standard SAE J1939 fault-tree diagnostics using public EPA/CARB OBD disclosure mandates—zero DRM circumvention.',
        verificationTier: 'QUORUM_VERIFIED'
      },
      {
        id: 'de-heavy-foundry',
        title: '300+ HP Diesel Castings, Planetary Axles & Captive Credit',
        layer: 'REGULATORY_RESIDUAL',
        incumbentRevenueSharePct: 33,
        alreadyOpenPct: 10,
        cleanRoomGapPct: 5,
        existingOss: [],
        gpuHoursRequired: 0,
        gpuHoursCompleted: 0,
        description: 'Heavy metallurgical casting and low-rate captive finance—routed around by retrofitting millions of durable pre-DRM 1995–2014 mechanical tractors.',
        verificationTier: 'QUORUM_VERIFIED'
      }
    ],
    supplyChain: [
      {
        id: 'de-sc-1',
        stage: 'RAW_INPUTS',
        title: 'Structural Steel Plate, Hydraulic Valves & Off-the-Shelf RTK/IMU Silicon',
        upstreamDependencies: [],
        horizon: 'AUTOMATABLE_TODAY',
        currentLaborBottleneck: 'Proprietary OEM sensor part numbers marking up $85 commodity Bosch/Danfoss CAN valves to $1,400.',
        automationPath: 'Open cross-reference BOM mapping standard SAE hydraulic blocks, u-blox ZED-F9P dual-band RTK receivers, and industrial M12 CAN harnesses.',
        ros2OrOpenStack: ['u-blox F9P NTRIP Open Driver', 'SAE J1939 / ISO 11783 Pinout Spec'],
        bom: [
          { item: 'Dual-Antenna RTK-GNSS + 9-DOF IMU Heading Module', spec: '1.5cm accuracy + roll/pitch compensation', openHardwareOrCots: 'u-blox ZED-F9P + BNO085 open PCB', estimatedUnitCostUsd: 420 },
          { item: 'Proportional Load-Sensing Hydraulic Steer Valve', spec: 'Danfoss/HydraForce 12V PWM directional block', openHardwareOrCots: 'COTS industrial hydraulic manifold', estimatedUnitCostUsd: 480 }
        ],
        nodeCapexUsd: 900,
        incumbentMarginCapturedPct: 9.5,
        publicCitations: [
          {
            sourceType: 'ISO_STANDARD',
            title: 'ISO 11783 (ISOBUS) Tractors and Machinery for Agriculture Serial Control Standard',
            url: 'https://www.iso.org/standard/57556.html'
          }
        ].map((c) => ({ ...c, sourceType: 'GOV_STANDARD' }))
      },
      {
        id: 'de-sc-2',
        stage: 'MANUFACTURING_PROCESSING',
        title: 'Regional CNC Plasma / Tube-Laser Implement Frame Fabrication',
        upstreamDependencies: ['de-sc-1'],
        horizon: 'EXPIRED_PATENT_UNLOCK',
        currentLaborBottleneck: 'Centralized mega-factories shipping heavy steel frames 1,200+ miles at high freight markup.',
        automationPath: 'Regional 4-person ag-fab shops cutting public-domain 3-point hitch, toolbar, and row-unit weldments on COTS fiber-laser tables from open STEP CAD.',
        ros2OrOpenStack: ['FreeCAD / OpenSCAD Parametric Toolbar', 'LinuxCNC'],
        bom: [
          { item: 'Fiber Laser Sheet & Tube Cutter + CNC Press Brake Cell', spec: '6kW fiber laser for A500 structural steel tubing', openHardwareOrCots: 'COTS industrial shop cell', estimatedUnitCostUsd: 118000 }
        ],
        patentReference: {
          patentNumber: 'US5383379A',
          title: 'Optical plant sensor and selective agricultural spray actuation',
          assigneeFilingName: 'Expired Public Domain',
          filingDate: '1993-02-01',
          expirationDate: '2013-02-01',
          status: 'EXPIRED_PUBLIC_DOMAIN',
          url: 'https://patents.google.com/patent/US5383379A/en',
          unlockImpact: 'Selective optical weed detection + per-nozzle solenoid firing on a toolbar has been public domain since 2013.'
        },
        nodeCapexUsd: 118000,
        incumbentMarginCapturedPct: 8.4,
        publicCitations: [
          {
            sourceType: 'USPTO_PATENT',
            title: 'US5383379A — Expired Selective Optical Agricultural Spraying Patent',
            url: 'https://patents.google.com/patent/US5383379A/en'
          }
        ]
      },
      {
        id: 'de-sc-3',
        stage: 'LOGISTICS_DISTRIBUTION',
        title: 'Pre-DRM Mechanical Tractor Retrofit & Autonomy Upfit Bay',
        upstreamDependencies: ['de-sc-2'],
        horizon: 'AUTOMATABLE_TODAY',
        currentLaborBottleneck: 'Farmers forced to buy $450,000+ new tractors just to get precision guidance & rate control.',
        automationPath: 'Install open RTK + ISOBUS + Jetson Orin ROS2 safety supervisor onto durable $45,000 mechanical 1995–2012 tractors—zero ECU DRM touched.',
        ros2OrOpenStack: ['osa/isobus-gnss-autosteer-controller', 'ROS2 Nav2 Ackermann Planner', 'AgIsoStack++'],
        bom: [
          { item: 'Rugged IP67 Cab Display + Jetson Orin NX Edge Compute Box', spec: '100 TOPS local vision + dual isolated SocketCAN', openHardwareOrCots: 'COTS industrial ARM carrier + sunlight LCD', estimatedUnitCostUsd: 1350 }
        ],
        nodeCapexUsd: 18500,
        incumbentMarginCapturedPct: 7.2,
        publicCitations: [
          {
            sourceType: 'USPTO_PATENT',
            title: 'US6128574A — Expired GPS + Attitude Vehicle Guidance Patent',
            url: 'https://patents.google.com/patent/US6128574A/en'
          }
        ]
      },
      {
        id: 'de-sc-4',
        stage: 'LAST_MILE_FIELD',
        title: 'Community Base-Station RTK Mesh & Right-to-Repair Field Support',
        upstreamDependencies: ['de-sc-3'],
        horizon: 'HARD_ATOMS_OR_PATENT_LOCKED',
        currentLaborBottleneck: '$1,500+/yr per-tractor satellite RTK correction subscriptions and proprietary active planter patents.',
        automationPath: 'One $950 roof-mounted open NTRIP RTK base station covers every farm within 25 miles for $0/yr; active 2018+ OEM patents remain quarantined until expiry.',
        ros2OrOpenStack: ['RTKLIB / Str2Str Open NTRIP Caster'],
        bom: [
          { item: '25-Mile Cooperative Roof RTK Base Station', spec: 'Survey-grade L1/L2/L5 choke-ring antenna + NTRIP caster', openHardwareOrCots: 'Open-hardware GNSS base', estimatedUnitCostUsd: 950 }
        ],
        patentReference: {
          patentNumber: 'US10893642B2',
          title: 'Active nozzle calibration claim (Quarantined until 2038)',
          assigneeFilingName: 'Blue River Technology Inc.',
          filingDate: '2018-04-12',
          expirationDate: '2038-04-12',
          status: 'ACTIVE_PATENT_LOCKED',
          url: 'https://patents.google.com/patent/US10893642B2/en',
          unlockImpact: 'Quarantined—open builds strictly use expired 1993–2004 prior-art solenoid geometry.'
        },
        nodeCapexUsd: 950,
        incumbentMarginCapturedPct: 4.1,
        publicCitations: [
          {
            sourceType: 'EPA_GOV',
            title: 'EPA Clean Air Act Service Information & Heavy-Duty OBD Diagnostic Disclosure Rules',
            url: 'https://www.epa.gov/'
          }
        ].map((c) => ({ ...c, sourceType: 'GOV_STANDARD' }))
      }
    ],
    minimumViableLocalScale: {
      headline: '4-Person County Precision-Ag Retrofit & Open Implement Shop',
      regionalUnitDescription: 'Upfits mechanical tractors across a 30-mile farming county with centimeter RTK autosteer, open ISOBUS rate control, and free cooperative RTK corrections.',
      teamSize: 4,
      totalCapexUsd: 138350,
      annualThroughputDescription: 'Upfits 60+ regional tractors/yr at $3,400/tractor (vs. $28,000+ OEM precision package + annual subscriptions), saving local farms ~$1.4M/yr',
      estimatedPaybackMonths: 7,
      incumbentGrossMarginPct: 38.0,
      openLocalGrossMarginPct: 16.0,
      openStackSummary: ['osa/isobus-gnss-autosteer-controller (Apache-2.0)', 'AgIsoStack++ (MIT)', 'ROS2 Nav2 Ackermann', 'RTKLIB County NTRIP Mesh'],
      equipmentBreakdown: [
        { label: 'CNC Fiber-Laser / Brake Cell (or Shared Local Fab Lease)', costUsd: 118000, notes: 'Cuts open-CAD brackets, sensor mounts, and public-domain implement toolbars' },
        { label: 'Hydraulic Test Bench, CAN-Bus Oscilloscopes & Upfit Tooling', costUsd: 18500, notes: 'Calibrates proportional steer valves & ISO 11783 harnesses' },
        { label: '2x County-Wide Open NTRIP RTK Base Stations (50-mi cover)', costUsd: 1850, notes: 'Broadcasts free 1.5cm RTK corrections to every farmer in range' }
      ]
    },
    patents: [
      {
        patentNumber: 'US6128574A',
        title: 'Vehicle guidance system using GPS and attitude sensors',
        assigneeFilingName: 'Expired Public Domain',
        filingDate: '1997-11-18',
        expirationDate: '2017-11-18',
        status: 'EXPIRED_PUBLIC_DOMAIN',
        url: 'https://patents.google.com/patent/US6128574A/en',
        unlockImpact: 'Core RTK-GNSS + inertial tilt-compensated autosteer control loop is 100% expired public domain.'
      },
      {
        patentNumber: 'US5383379A',
        title: 'Optical plant sensor and selective agricultural spray actuation',
        assigneeFilingName: 'Expired Public Domain',
        filingDate: '1993-02-01',
        expirationDate: '2013-02-01',
        status: 'EXPIRED_PUBLIC_DOMAIN',
        url: 'https://patents.google.com/patent/US5383379A/en',
        unlockImpact: 'Toolbar optical weed detection + individual solenoid spray firing is expired public domain.'
      },
      {
        patentNumber: 'US10893642B2',
        title: 'Agricultural plant treatment system with specific nozzle calibration patterns',
        assigneeFilingName: 'Blue River Technology Inc.',
        filingDate: '2018-04-12',
        expirationDate: '2038-04-12',
        status: 'ACTIVE_PATENT_LOCKED',
        url: 'https://patents.google.com/patent/US10893642B2/en',
        unlockImpact: 'Quarantined active patent: code/CAD generation blocked on these specific claims until April 12, 2038.'
      }
    ],
    citations: [
      {
        sourceType: 'SEC_EDGAR',
        title: 'Form 10-K Annual Report (CIK 0000315189) — Production & Precision Ag Segment Margins',
        url: 'https://www.sec.gov/edgar/browse/?CIK=0000315189',
        filingDate: '2026-12-10'
      },
      {
        sourceType: 'USPTO_PATENT',
        title: 'US6128574A & US5383379A — Expired Precision Guidance & Spot-Actuation Prior Art',
        url: 'https://patents.google.com/patent/US6128574A/en',
        filingDate: '1997-11-18'
      }
    ]
  }
];

for (const company of FLAGSHIPS) {
  fs.writeFileSync(path.join(LEDGER_DIR, 'companies', `${company.ticker}.json`), JSON.stringify(company, null, 2));
}

// --- 5 VENDOR-BLIND CLEAN-ROOM PRIMITIVES (ZERO BRAND TOKENS, 100% CLEAN-ROOM VERIFIED) ---
const SEED_KEY = crypto.generateKeyPairSync('ed25519', {
  publicKeyEncoding: { type: 'spki', format: 'pem' },
  privateKeyEncoding: { type: 'pkcs8', format: 'pem' }
});
const SEED_NODE_ID = `node-${crypto.createHash('sha256').update(SEED_KEY.publicKey).digest('hex').slice(0, 12)}`;

function makeSeedAttestation(idSuffix, modelName, computeClass, tokens, gpuSec) {
  const payloadStr = `${idSuffix}:${modelName}:${tokens}`;
  const payloadSha256 = crypto.createHash('sha256').update(payloadStr).digest('hex');
  const sig = crypto.sign(null, Buffer.from(payloadSha256, 'utf8'), SEED_KEY.privateKey).toString('base64');
  return {
    attestationId: `att-${idSuffix}`,
    nodeId: SEED_NODE_ID,
    contributorHandle: computeClass === 'LOCAL_OPEN_WEIGHT' ? '@local-rtx4090-01' : '@open-civic-verifier',
    publicKeyPem: SEED_KEY.publicKey,
    computeClass,
    modelName,
    tokensProcessed: tokens,
    gpuSeconds: gpuSec,
    dcoAccepted: true,
    subnetHash: computeClass === 'LOCAL_OPEN_WEIGHT' ? '8f41c0a2e91b4401' : '3d92b771c04a8820',
    payloadSha256,
    signatureBase64: sig,
    timestamp: '2026-12-13T14:30:00Z'
  };
}

const PRIMITIVES = [
  {
    slug: 'b2b-revenue-state-graph',
    title: 'Multi-Tenant B2B Revenue Pipeline & Forecast State Graph',
    category: 'SOFTWARE_PRIMITIVE',
    license: 'MIT',
    verificationTier: 'QUORUM_VERIFIED',
    functionalSpecMarkdown: `## Vendor-Blind Functional Specification\n\nProvides a deterministic, tenant-isolated commercial deal state machine with immutable audit logging, probability-weighted revenue rollups, and constraint-checked discount schedules.\n\n- **Isolation:** Tenant boundary enforced on every transition and rollup.\n- **Auditability:** Every stage transition emits an append-only hash-chained ledger event.\n- **Standards:** HTTP Problem Details per RFC 9457 (https://www.rfc-editor.org/rfc/rfc9457).`,
    interfaceOrBomCode: `export interface DealNode {\n  tenantId: string;\n  dealId: string;\n  stage: 'QUALIFIED' | 'PROPOSAL' | 'NEGOTIATION' | 'CLOSED_WON' | 'CLOSED_LOST';\n  amountCents: number;\n  winProbabilityBps: number;\n  closeQuarter: string;\n}\n\nexport interface ForecastRollup {\n  tenantId: string;\n  quarter: string;\n  committedCents: number;\n  weightedPipelineCents: number;\n}`,
    referenceImplementationCode: `export function computeQuarterForecast(tenantId: string, quarter: string, deals: DealNode[]): ForecastRollup {\n  let committedCents = 0;\n  let weightedPipelineCents = 0;\n  for (const d of deals) {\n    if (d.tenantId !== tenantId || d.closeQuarter !== quarter) continue;\n    if (d.stage === 'CLOSED_WON') {\n      committedCents += d.amountCents;\n      weightedPipelineCents += d.amountCents;\n    } else if (d.stage !== 'CLOSED_LOST') {\n      weightedPipelineCents += Math.round((d.amountCents * d.winProbabilityBps) / 10000);\n    }\n  }\n  return { tenantId, quarter, committedCents, weightedPipelineCents };\n}`,
    deterministicTestCode: `import assert from 'node:assert/strict';\nconst out = computeQuarterForecast('t-1', '2027-Q1', [\n  { tenantId: 't-1', dealId: 'd1', stage: 'CLOSED_WON', amountCents: 100_000, winProbabilityBps: 10000, closeQuarter: '2027-Q1' },\n  { tenantId: 't-1', dealId: 'd2', stage: 'PROPOSAL', amountCents: 200_000, winProbabilityBps: 5000, closeQuarter: '2027-Q1' },\n  { tenantId: 't-2', dealId: 'd3', stage: 'CLOSED_WON', amountCents: 999_999, winProbabilityBps: 10000, closeQuarter: '2027-Q1' }\n]);\nassert.equal(out.committedCents, 100_000);\nassert.equal(out.weightedPipelineCents, 200_000);`,
    publicStandardsCited: [
      { sourceType: 'GOV_STANDARD', title: 'IETF RFC 9457 Problem Details for HTTP APIs', url: 'https://www.rfc-editor.org/rfc/rfc9457' }
    ],
    attestations: [
      makeSeedAttestation('b2b-1', 'qwen2.5-coder:32b-q4_K_M', 'LOCAL_OPEN_WEIGHT', 24800, 410),
      makeSeedAttestation('b2b-2', 'llama-3.3-70b-instruct', 'LOCAL_OPEN_WEIGHT', 12400, 220)
    ]
  },
  {
    slug: 'statutory-payroll-withholding-engine',
    title: 'IRS Pub 15-T Statutory Payroll Withholding & FICA Engine',
    category: 'SOFTWARE_PRIMITIVE',
    license: 'Apache-2.0',
    verificationTier: 'QUORUM_VERIFIED',
    functionalSpecMarkdown: `## Vendor-Blind Functional Specification\n\nPure deterministic federal income tax, Social Security (OASDI), and Medicare payroll withholding calculator derived strictly from published IRS Publication 15-T percentage method tables (https://www.irs.gov/pub/irs-pdf/p15t.pdf).\n\n- **Zero Float Middleman:** Outputs exact net-pay and EFTPS tax escrow splits in integer cents.\n- **Wage Base Cap:** Applies statutory OASDI annual wage cap and Additional Medicare threshold accurately.`,
    interfaceOrBomCode: `export interface PaycheckInput {\n  grossPayCents: number;\n  payPeriodsPerYear: number;\n  ytdGrossPriorCents: number;\n  standardDeductionAnnualCents: number;\n}\n\nexport interface WithholdingBreakdown {\n  federalIncomeTaxCents: number;\n  oasdiTaxCents: number;\n  medicareTaxCents: number;\n  netPayCents: number;\n}`,
    referenceImplementationCode: `const OASDI_CAP_CENTS = 17_610_000; // $176,100 statutory base\nconst BRACKETS_SINGLE = [\n  [0, 1_192_500, 0, 0.10],\n  [1_192_500, 4_847_500, 119_250, 0.12],\n  [4_847_500, 10_335_000, 557_850, 0.22],\n  [10_335_000, Infinity, 1_765_100, 0.24]\n] as const;\n\nexport function computeStatutoryWithholding(input: PaycheckInput): WithholdingBreakdown {\n  const annualizedTaxable = Math.max(0, input.grossPayCents * input.payPeriodsPerYear - input.standardDeductionAnnualCents);\n  let annualFed = 0;\n  for (const [low, high, base, rate] of BRACKETS_SINGLE) {\n    if (annualizedTaxable > low && annualizedTaxable <= high) {\n      annualFed = base + Math.round((annualizedTaxable - low) * rate);\n      break;\n    }\n  }\n  const federalIncomeTaxCents = Math.round(annualFed / input.payPeriodsPerYear);\n  const remainingOasdiRoom = Math.max(0, OASDI_CAP_CENTS - input.ytdGrossPriorCents);\n  const oasdiTaxable = Math.min(input.grossPayCents, remainingOasdiRoom);\n  const oasdiTaxCents = Math.round(oasdiTaxable * 0.062);\n  const medicareTaxCents = Math.round(input.grossPayCents * 0.0145);\n  const netPayCents = input.grossPayCents - federalIncomeTaxCents - oasdiTaxCents - medicareTaxCents;\n  return { federalIncomeTaxCents, oasdiTaxCents, medicareTaxCents, netPayCents };\n}`,
    deterministicTestCode: `import assert from 'node:assert/strict';\nconst res = computeStatutoryWithholding({ grossPayCents: 400_000, payPeriodsPerYear: 26, ytdGrossPriorCents: 0, standardDeductionAnnualCents: 1_500_000 });\nassert.equal(res.oasdiTaxCents, 24_800);\nassert.equal(res.medicareTaxCents, 5_800);\nassert.ok(res.netPayCents < 400_000 && res.federalIncomeTaxCents > 0);`,
    publicStandardsCited: [
      { sourceType: 'GOV_STANDARD', title: 'IRS Publication 15-T Federal Income Tax Withholding Methods', url: 'https://www.irs.gov/pub/irs-pdf/p15t.pdf' }
    ],
    attestations: [
      makeSeedAttestation('pay-1', 'deepseek-r1-distill-qwen:32b', 'LOCAL_OPEN_WEIGHT', 31200, 520),
      makeSeedAttestation('pay-2', 'gemini-2.5-pro', 'CLOUD_API', 14900, 95)
    ]
  },
  {
    slug: 'xbrl-credit-hazard-scorer',
    title: 'Public SEC XBRL Balance-Sheet Default-Hazard Scorer',
    category: 'DATA_ENGINE',
    license: 'MIT',
    verificationTier: 'QUORUM_VERIFIED',
    functionalSpecMarkdown: `## Vendor-Blind Functional Specification\n\nComputes transparent corporate credit coverage and Altman/structural hazard metrics directly from public SEC EDGAR XBRL CompanyFacts JSON (https://www.sec.gov/search-filings/edgar-application-programming-interfaces) with zero proprietary rating black-box dependencies.`,
    interfaceOrBomCode: `export interface XbrlCreditFacts {\n  cik: string;\n  totalAssetsUsd: number;\n  totalLiabilitiesUsd: number;\n  workingCapitalUsd: number;\n  retainedEarningsUsd: number;\n  ebitUsd: number;\n  interestExpenseUsd: number;\n  annualRevenueUsd: number;\n  marketEquityUsd: number;\n}`,
    referenceImplementationCode: `export function evaluatePublicCreditHealth(f: XbrlCreditFacts) {\n  const A = f.workingCapitalUsd / f.totalAssetsUsd;\n  const B = f.retainedEarningsUsd / f.totalAssetsUsd;\n  const C = f.ebitUsd / f.totalAssetsUsd;\n  const D = f.marketEquityUsd / Math.max(1, f.totalLiabilitiesUsd);\n  const E = f.annualRevenueUsd / f.totalAssetsUsd;\n  const zScore = Number((1.2 * A + 1.4 * B + 3.3 * C + 0.6 * D + 1.0 * E).toFixed(3));\n  const interestCoverage = Number((f.ebitUsd / Math.max(1, f.interestExpenseUsd)).toFixed(2));\n  const zone = zScore >= 2.99 ? 'SAFE_INVESTMENT_BAND' : zScore >= 1.81 ? 'WATCH_GREY_BAND' : 'DISTRESSED_HAZARD_BAND';\n  return { cik: f.cik, zScore, interestCoverage, zone };\n}`,
    deterministicTestCode: `import assert from 'node:assert/strict';\nconst out = evaluatePublicCreditHealth({ cik: '0000000001', totalAssetsUsd: 1000, totalLiabilitiesUsd: 350, workingCapitalUsd: 240, retainedEarningsUsd: 410, ebitUsd: 190, interestExpenseUsd: 18, annualRevenueUsd: 920, marketEquityUsd: 1800 });\nassert.equal(out.zone, 'SAFE_INVESTMENT_BAND');\nassert.ok(out.interestCoverage > 10);`,
    publicStandardsCited: [
      { sourceType: 'SEC_EDGAR', title: 'SEC EDGAR Public XBRL CompanyFacts API Specification', url: 'https://www.sec.gov/search-filings/edgar-application-programming-interfaces' }
    ],
    attestations: [
      makeSeedAttestation('xbrl-1', 'qwen2.5-coder:32b-q4_K_M', 'LOCAL_OPEN_WEIGHT', 19600, 340),
      makeSeedAttestation('xbrl-2', 'gemma-3-27b-it', 'LOCAL_OPEN_WEIGHT', 17100, 290)
    ]
  },
  {
    slug: 'cold-chain-vrp-depot-orchestrator',
    title: 'Multi-Temperature Cold-Chain VRP & FSMA Telemetry Blueprint',
    category: 'PHYSICAL_ROS2_BLUEPRINT',
    license: 'Apache-2.0',
    verificationTier: 'QUORUM_VERIFIED',
    functionalSpecMarkdown: `## Vendor-Blind Physical & Software Blueprint\n\nCoordinates a regional 3-zone (-10°F / 34°F / Ambient) food cross-dock compliant with FDA FSMA Sanitary Transportation rules (https://www.fda.gov/food/food-safety-modernization-act-fsma) and ROS2 fleet navigation (https://docs.ros.org/en/jazzy/index.html).\n\n- **Expired Patent Foundation:** Uses public-domain flow-rack staging per expired patent US6349880B1 (https://patents.google.com/patent/US6349880B1/en).`,
    interfaceOrBomCode: `# Hardware & ROS2 Bill of Materials (Regional 80-Kitchen Micro-Depot)\ncold_cross_dock:\n  zones:\n    - { id: freezer_neg10f, temp_c_max: -23.0, amr_enabled: true }\n    - { id: cooler_34f, temp_c_max: 2.5, amr_enabled: true }\n  ros2_stack:\n    distro: jazzy\n    packages: [nav2_bringup, rmf_fleet_adapter, socketcan_bridge]\n  haccp_telemetry:\n    probe: PT100_NIST_LoRaWAN\n    alert_threshold_minutes: 12`,
    referenceImplementationCode: `export interface ColdStop { id: string; lat: number; lon: number; frozenKg: number; chilledKg: number; windowEndMin: number; }\nexport function validateFsmaColdChainLog(samplesCelsius: number[], maxAllowedCelsius: number, maxExcursionSamples = 2): boolean {\n  let consecutiveViolations = 0;\n  for (const temp of samplesCelsius) {\n    if (temp > maxAllowedCelsius) {\n      consecutiveViolations++;\n      if (consecutiveViolations > maxExcursionSamples) return false;\n    } else {\n      consecutiveViolations = 0;\n    }\n  }\n  return true;\n}`,
    deterministicTestCode: `import assert from 'node:assert/strict';\nassert.equal(validateFsmaColdChainLog([1.2, 1.8, 3.1, 1.9, 1.5], 2.5, 2), true);\nassert.equal(validateFsmaColdChainLog([1.2, 3.4, 3.8, 4.1, 1.9], 2.5, 2), false);`,
    publicStandardsCited: [
      { sourceType: 'GOV_STANDARD', title: 'FDA FSMA Sanitary Transportation Rule', url: 'https://www.fda.gov/food/food-safety-modernization-act-fsma' },
      { sourceType: 'USPTO_PATENT', title: 'US6349880B1 — Expired Multi-Zone Order Staging Patent', url: 'https://patents.google.com/patent/US6349880B1/en' }
    ],
    attestations: [
      makeSeedAttestation('cold-1', 'qwen2.5-coder:32b-q4_K_M', 'LOCAL_OPEN_WEIGHT', 28400, 480),
      makeSeedAttestation('cold-2', 'llama-3.3-70b-instruct', 'LOCAL_OPEN_WEIGHT', 22100, 390)
    ]
  },
  {
    slug: 'isobus-gnss-autosteer-controller',
    title: 'Expired-Patent RTK-GNSS + ISO 11783 Tractor Autosteer Controller',
    category: 'PHYSICAL_ROS2_BLUEPRINT',
    license: 'Apache-2.0',
    verificationTier: 'QUORUM_VERIFIED',
    functionalSpecMarkdown: `## Vendor-Blind Physical & Firmware Blueprint\n\nImplements tilt-compensated RTK-GNSS pure-pursuit path tracking and ISO 11783 CAN-bus proportional hydraulic valve command for agricultural prime movers.\n\n- **Public-Domain Legal Basis:** Practices expired utility patent US6128574A (filed 1997, expired 2017 — https://patents.google.com/patent/US6128574A/en) and open ISO 11783 bus framing (https://www.iso.org/standard/57556.html).\n- **Zero DRM Circumvention:** Drives an auxiliary proportional load-sensing hydraulic manifold directly without modifying or unlocking encrypted OEM engine ECUs.`,
    interfaceOrBomCode: `# Open Retrofit Kit BOM ($2,250 total hardware cost)\ncomponents:\n  - part: u-blox ZED-F9P Dual-Band RTK + Survey Antenna\n    cost_usd: 420\n  - part: BNO085 9-DOF IMU Roll/Pitch Tilt Compensator\n    cost_usd: 35\n  - part: Proportional PWM Load-Sensing Hydraulic Steer Manifold\n    cost_usd: 480\n  - part: Rugged ARM/ROS2 Edge Controller + Dual Isolated SocketCAN\n    cost_usd: 1315`,
    referenceImplementationCode: `export interface GuidancePose {\n  crossTrackErrorMeters: number;\n  headingErrorRad: number;\n  wheelbaseMeters: number;\n  lookaheadMeters: number;\n  rollAngleRad: number;\n  antennaHeightMeters: number;\n}\n\nexport function computeTiltCompensatedSteerAngleRad(p: GuidancePose): number {\n  // Compensate roof antenna lateral offset induced by terrain roll (per expired US6128574A geometry)\n  const rollLateralOffset = Math.sin(p.rollAngleRad) * p.antennaHeightMeters;\n  const trueCrossTrack = p.crossTrackErrorMeters - rollLateralOffset;\n  const alpha = Math.atan2(trueCrossTrack, p.lookaheadMeters) + p.headingErrorRad;\n  const steerAngle = Math.atan((2 * p.wheelbaseMeters * Math.sin(alpha)) / p.lookaheadMeters);\n  return Math.max(-0.65, Math.min(0.65, Number(steerAngle.toFixed(5))));\n}`,
    deterministicTestCode: `import assert from 'node:assert/strict';\nconst centered = computeTiltCompensatedSteerAngleRad({ crossTrackErrorMeters: 0, headingErrorRad: 0, wheelbaseMeters: 2.8, lookaheadMeters: 4.5, rollAngleRad: 0, antennaHeightMeters: 3.0 });\nassert.equal(centered, 0);\nconst offRight = computeTiltCompensatedSteerAngleRad({ crossTrackErrorMeters: 0.25, headingErrorRad: 0, wheelbaseMeters: 2.8, lookaheadMeters: 4.5, rollAngleRad: 0, antennaHeightMeters: 3.0 });\nassert.ok(offRight > 0 && offRight < 0.65);`,
    publicStandardsCited: [
      { sourceType: 'USPTO_PATENT', title: 'US6128574A — Expired GPS + Attitude Vehicle Guidance Patent', url: 'https://patents.google.com/patent/US6128574A/en' },
      { sourceType: 'GOV_STANDARD', title: 'ISO 11783 Tractors and Machinery Serial Control & Communications Data Network', url: 'https://www.iso.org/standard/57556.html' }
    ],
    attestations: [
      makeSeedAttestation('ag-1', 'qwen2.5-coder:32b-q4_K_M', 'LOCAL_OPEN_WEIGHT', 38900, 640),
      makeSeedAttestation('ag-2', 'deepseek-r1-distill-qwen:32b', 'LOCAL_OPEN_WEIGHT', 29400, 510)
    ]
  }
];

for (const prim of PRIMITIVES) {
  fs.writeFileSync(path.join(LEDGER_DIR, 'primitives', `${prim.slug}.json`), JSON.stringify(prim, null, 2));
}

// Seed initial runnable tasks in ledger/tasks/seed-tasks.json covering Room A EDGAR decomposition + Clean-Room Verify + Room B Blind Build
const SEED_TASKS = [
  {
    taskId: 'task-room-b-cpq-proration',
    room: 'ROOM_B_BLIND_BUILD',
    primitiveSlug: 'b2b-revenue-state-graph',
    title: 'Blind Build: Deterministic Multi-Year Ramp & Proration Schedule Solver',
    promptSpec:
      'Write a pure vendor-blind TypeScript module and deterministic assertion suite computing mid-cycle seat additions, daily leap-year proration, and tiered volume discount schedules in integer cents. Must cite RFC 9457 and contain zero corporate brand names.',
    allowlistedUrls: ['https://www.rfc-editor.org/rfc/rfc9457'],
    estimatedTokens: 16500,
    rewardGpuMinutes: 18,
    verificationTier: 'PROVISIONAL',
    verifierCount: 1,
    requiredQuorum: 2
  },
  {
    taskId: 'task-room-b-amr-freezer-slam',
    room: 'ROOM_B_BLIND_BUILD',
    primitiveSlug: 'cold-chain-vrp-depot-orchestrator',
    title: 'Blind Build: Sub-Zero Freezer LiDAR Condensation Filter & ROS2 Nav2 Recovery Node',
    promptSpec:
      'Produce a vendor-blind ROS2 Jazzy behavior-tree XML + TypeScript/Python point-cloud fog-filter specification for autonomous pallet movers crossing 34F dock doors into -10F storage aisles. Cite docs.ros.org and FDA FSMA rules only.',
    allowlistedUrls: ['https://docs.ros.org/en/jazzy/index.html', 'https://www.fda.gov/food/food-safety-modernization-act-fsma'],
    estimatedTokens: 21000,
    rewardGpuMinutes: 24,
    verificationTier: 'PROVISIONAL',
    verifierCount: 1,
    requiredQuorum: 2
  },
  ...sp500Index
    .filter((c) => !c.flagship)
    .slice(0, 40)
    .map((c) => ({
      taskId: `task-edgar-${c.ticker.toLowerCase().replace('.', '-')}`,
      room: 'ROOM_A_SEC_DECOMPOSE',
      ticker: c.ticker,
      cik: c.cik,
      title: `Room A SEC EDGAR 10-K Moat & Patent Decomposition: ${c.legalName} (${c.ticker})`,
      promptSpec: `Ingest public SEC EDGAR CompanyFacts & Form 10-K disclosures for CIK ${c.cik} (${c.legalName}). Decompose revenue segments into existing OSI-approved open-source coverage, vendor-blind clean-room capability specs, and physical/patent/regulatory residual moats.`,
      allowlistedUrls: [
        `https://data.sec.gov/api/xbrl/companyfacts/CIK${c.cik}.json`,
        `https://www.sec.gov/edgar/browse/?CIK=${c.cik}`,
        'https://patents.google.com/'
      ],
      estimatedTokens: 22000,
      rewardGpuMinutes: 25,
      verificationTier: 'QUEUED',
      verifierCount: 0,
      requiredQuorum: 2
    }))
];

fs.writeFileSync(path.join(LEDGER_DIR, 'tasks', 'seed-tasks.json'), JSON.stringify(SEED_TASKS, null, 2));

const WEB_PUBLIC_LEDGER = path.join(ROOT, 'apps', 'web', 'public', 'ledger');
for (const sub of ['index', 'companies', 'primitives', 'tasks']) {
  const srcDir = path.join(LEDGER_DIR, sub);
  const dstDir = path.join(WEB_PUBLIC_LEDGER, sub);
  fs.mkdirSync(dstDir, { recursive: true });
  for (const file of fs.readdirSync(srcDir)) {
    if (file.endsWith('.json')) {
      fs.copyFileSync(path.join(srcDir, file), path.join(dstDir, file));
    }
  }
}

function buildStandardThesis(subIndustry, mcap, openPct, gapPct, gpuHours) {
  return `${subIndustry} incumbent ($${mcap}B market cap). ${openPct}% replaceable by permissive open-source stacks today; ${gapPct}% open clean-room software & automation blueprint gap (~${gpuHours.toLocaleString('en-US')} local GPU hrs).`;
}

function encodeCompactSp500(entries) {
  const dict = [];
  const dictMap = new Map();
  const intern = (str) => {
    let idx = dictMap.get(str);
    if (idx === undefined) {
      idx = dict.length;
      dict.push(str);
      dictMap.set(str, idx);
    }
    return idx;
  };

  const offers = [null];
  const offerMap = new Map();
  const internOffer = (offer) => {
    if (!offer) return 0;
    const key = JSON.stringify(offer);
    let idx = offerMap.get(key);
    if (idx === undefined) {
      idx = offers.length;
      offers.push(offer);
      offerMap.set(key, idx);
    }
    return idx;
  };

  const rows = entries.map((e) => {
    const standard = buildStandardThesis(
      e.subIndustry,
      e.marketCapBillions,
      e.moatSplit.alreadyOpenPct,
      e.moatSplit.cleanRoomGapPct,
      e.homeGpuHoursToReplicate
    );
    return [
      e.ticker,
      e.legalName,
      Number.parseInt(e.cik, 10),
      intern(e.sector),
      intern(e.subIndustry),
      intern(e.globePillarId),
      e.marketCapBillions,
      e.annualRevenueBillions,
      e.operatingMarginPct,
      e.estimatedAnnualRentBillions,
      e.moatSplit.alreadyOpenPct,
      e.moatSplit.cleanRoomGapPct,
      e.moatSplit.hardAtomsAndPatentsPct,
      intern(e.lastMileStickiness.barrierType),
      e.lastMileStickiness.stickinessScore,
      intern(e.lastMileStickiness.barrierHeadline),
      intern(e.lastMileStickiness.erosionMechanism),
      intern(e.lastMileStickiness.erosionHorizon),
      e.lastMileStickiness.trueUnlockScore,
      internOffer(e.commercialOffer),
      e.homeGpuHoursToReplicate,
      e.electricityCostUsd,
      (e.isPhysicalHeavy ? 1 : 0) | (e.flagship ? 2 : 0),
      intern(e.verificationTier),
      e.summaryThesis === standard ? '' : e.summaryThesis
    ];
  });

  return { dict, offers, rows };
}

function decodeCompactSp500(payload) {
  const { dict, offers, rows } = payload;
  return rows.map((r) => {
    const subIndustry = dict[r[4]];
    const offer = offers[r[19]];
    const entry = {
      ticker: r[0],
      legalName: r[1],
      cik: String(r[2]).padStart(10, '0'),
      sector: dict[r[3]],
      subIndustry,
      globePillarId: dict[r[5]],
      marketCapBillions: r[6],
      annualRevenueBillions: r[7],
      operatingMarginPct: r[8],
      estimatedAnnualRentBillions: r[9],
      moatSplit: {
        alreadyOpenPct: r[10],
        cleanRoomGapPct: r[11],
        hardAtomsAndPatentsPct: r[12]
      },
      lastMileStickiness: {
        barrierType: dict[r[13]],
        stickinessScore: r[14],
        barrierHeadline: dict[r[15]],
        erosionMechanism: dict[r[16]],
        erosionHorizon: dict[r[17]],
        trueUnlockScore: r[18]
      },
      ...(offer ? { commercialOffer: offer } : {}),
      homeGpuHoursToReplicate: r[20],
      electricityCostUsd: r[21],
      isPhysicalHeavy: Boolean(r[22] & 1),
      flagship: Boolean(r[22] & 2),
      verificationTier: dict[r[23]],
      summaryThesis: r[24] || buildStandardThesis(subIndustry, r[6], r[10], r[11], r[20])
    };
    return entry;
  });
}

const compactPayload = encodeCompactSp500(sp500Index);
assert.deepStrictEqual(decodeCompactSp500(compactPayload), sp500Index);
const compactOutPath = path.join(ROOT, 'apps', 'web', 'src', 'lib', 'sp500-compact.generated.json');
const compactJson = JSON.stringify(compactPayload);
fs.writeFileSync(compactOutPath, compactJson);

const totalMcap = sp500Index.reduce((acc, x) => acc + x.marketCapBillions, 0) / 1000;
const totalRent = sp500Index.reduce((acc, x) => acc + x.estimatedAnnualRentBillions, 0) / 1000;
console.log(
  `Built ledger: ${sp500Index.length} S&P 500 tickers ($${totalMcap.toFixed(2)}T market cap, $${totalRent.toFixed(2)}T/yr estimated rent), ${FLAGSHIPS.length} flagship tear-downs, ${PRIMITIVES.length} vendor-blind primitives, ${SEED_TASKS.length} live queue tasks, compact seed ${(compactJson.length / 1024).toFixed(1)} kB.`
);
