const expedition = (id, year, mountain, peakId, values) => ({
  id,
  sourceId: id,
  // Only the two Everest expeditions have a matching synthetic roster row.
  rosterRows: peakId === 'EVEREST' ? 1 : 0,
  rosterMemberSummits: peakId === 'EVEREST' ? 1 : 0,
  rosterHiredSummits: 0,
  rosterMemberDeaths: 0,
  rosterHiredDeaths: 0,
  year,
  mountain,
  peakId,
  teamMembers: values.teamMembers,
  hiredStaff: values.hiredStaff,
  participants: values.teamMembers + values.hiredStaff,
  summiters: values.memberSummiters + values.summitHired,
  summitHired: values.summitHired,
  memberSummiters: values.memberSummiters,
  deaths: (values.memberDeaths || 0) + (values.hiredDeaths || 0),
  memberDeaths: values.memberDeaths || 0,
  hiredDeaths: values.hiredDeaths || 0,
  season: Object.prototype.hasOwnProperty.call(values, 'season') ? values.season : 2,
  disputed: false,
  claimed: false,
  route: 'South Col',
  route2: '',
  route3: '',
  route4: '',
  routeNormalized: 'south col',
  route2Normalized: '',
  route3Normalized: '',
  route4Normalized: '',
  era: values.era || 'commercial',
  oxygen: values.oxygen ?? true,
  hasRecordedSummit: values.memberSummiters + values.summitHired > 0,
  hasMemberSummit: values.memberSummiters > 0,
  hasUndisputedSummit: values.memberSummiters > 0,
  sourceResult: values.memberSummiters > 0 ? 'summit' : 'fail',
  sourceLabel: values.memberSummiters > 0 ? 'Summit' : 'No summit, deaths recorded',
  searchKey: `${mountain} ${id}`.toLowerCase(),
  leaderName: 'Test Leader',
  leaderOrRole: 'Test Leader',
  leaderKind: 'person',
});

const expeditions = [
  expedition('EVR-1990', 1990, 'Everest', 'EVEREST', { teamMembers: 100, hiredStaff: 20, memberSummiters: 20, summitHired: 4, memberDeaths: 1, hiredDeaths: 0, era: 'transitional', season: 1 }),
  expedition('EVR-2020', 2020, 'Everest', 'EVEREST', { teamMembers: 60, hiredStaff: 15, memberSummiters: 10, summitHired: 3, season: 2 }),
  expedition('K2-2020', 2020, 'K2', 'K2', { teamMembers: 20, hiredStaff: 5, memberSummiters: 2, summitHired: 1, memberDeaths: 2, era: 'commercial', season: 1 }),
  expedition('LHO-2021', 2021, 'Lhotse', 'LOHTSE', { teamMembers: 10, hiredStaff: 2, memberSummiters: 1, summitHired: 1, season: null }),
  expedition('LOW-1980', 1980, 'Low Peak', 'LOW', { teamMembers: 5, hiredStaff: 1, memberSummiters: 0, summitHired: 0, era: 'expeditionary' }),
  expedition('HIGH-1980', 1980, 'Eight Peak', 'HIGH', { teamMembers: 6, hiredStaff: 1, memberSummiters: 1, summitHired: 0, era: 'expeditionary' }),
  expedition('HIGHER-1980', 1980, 'Higher Peak', 'HIGHER', { teamMembers: 7, hiredStaff: 1, memberSummiters: 1, summitHired: 0, era: 'expeditionary' }),
  expedition('UNKNOWN-1980', 1980, 'Unknown Height', 'UNKNOWN', { teamMembers: 8, hiredStaff: 1, memberSummiters: 0, summitHired: 0, era: 'expeditionary' }),
];

const peaks = [
  { peakId: 'EVEREST', name: 'Everest', alternateName: 'Sagarmatha', location: 'Nepal', heightM: 8849, expeditions: 2, memberAttempts: 160, memberSummits: 30, memberDeaths: 1, deaths: 1, hiredDeaths: 0, memberSummitRate: 18.75, decadeCounts: { 1990: 1, 2020: 1 }, open: true, trekking: false, firstYear: 1990, firstSummiters: 'Test Leader' },
  { peakId: 'K2', name: 'K2', alternateName: '', location: 'Pakistan', heightM: 8611, expeditions: 1, memberAttempts: 20, memberSummits: 2, memberDeaths: 2, deaths: 4, hiredDeaths: 2, memberSummitRate: 10, decadeCounts: { 2020: 1 }, open: true, trekking: false, firstYear: 2020, firstSummiters: 'Test Leader' },
  { peakId: 'LOHTSE', name: 'Lhotse', alternateName: '', location: 'Nepal', heightM: 8516, expeditions: 1, memberAttempts: 10, memberSummits: 1, memberDeaths: 0, deaths: 0, hiredDeaths: 0, memberSummitRate: 10, decadeCounts: { 2020: 1 }, open: true, trekking: false, firstYear: 2021, firstSummiters: 'Test Leader' },
  { peakId: 'LOW', name: 'Low Peak', alternateName: '', location: 'Nepal', heightM: 7999, expeditions: 1, memberAttempts: 5, memberSummits: 0, memberDeaths: 0, deaths: 0, hiredDeaths: 0, memberSummitRate: 0, decadeCounts: { 1980: 1 }, open: true, trekking: false, firstYear: 1980, firstSummiters: '' },
  { peakId: 'HIGH', name: 'Eight Peak', alternateName: '', location: 'Nepal', heightM: 8000, expeditions: 1, memberAttempts: 6, memberSummits: 1, memberDeaths: 0, deaths: 0, hiredDeaths: 0, memberSummitRate: 16.7, decadeCounts: { 1980: 1 }, open: true, trekking: false, firstYear: 1980, firstSummiters: 'Test Leader' },
  { peakId: 'HIGHER', name: 'Higher Peak', alternateName: '', location: 'Nepal', heightM: 8001, expeditions: 1, memberAttempts: 7, memberSummits: 1, memberDeaths: 0, deaths: 0, hiredDeaths: 0, memberSummitRate: 14.3, decadeCounts: { 1980: 1 }, open: true, trekking: false, firstYear: 1980, firstSummiters: 'Test Leader' },
  { peakId: 'UNKNOWN', name: 'Unknown Height', alternateName: '', location: 'Nepal', heightM: null, expeditions: 1, memberAttempts: 8, memberSummits: 0, memberDeaths: 0, deaths: 0, hiredDeaths: 0, memberSummitRate: 0, decadeCounts: { 1980: 1 }, open: true, trekking: false, firstYear: 1980, firstSummiters: '' },
];

const people = [{
  personKey: 'alice-test', name: 'Alice Sherpa', citizenship: 'Nepal', identityConfidence: 'moderate', identityReason: 'matching name and citizenship', possibleMerge: false, appearances: 2, summits: 2, deaths: 0, hiredAppearances: 0, peaks: ['Everest'], years: [1990, 2020], birthYear: 1970, firstYear: 1990, lastYear: 2020, topPeakId: 'EVEREST', topPeak: 'Everest', peakCount: 1,
}];

const members = [
  { expeditionId: 'EVR-1990', personKey: 'alice-test', year: 1990, mountain: 'Everest', name: 'Alice Sherpa', citizenship: 'Nepal', age: 20, status: 'Summit', hired: false, support: false, leader: false, summit: true, claimed: false, disputed: false, oxygen: true, died: false },
  { expeditionId: 'EVR-2020', personKey: 'alice-test', year: 2020, mountain: 'Everest', name: 'Alice Sherpa', citizenship: 'Nepal', age: 50, status: 'Summit', hired: false, support: false, leader: false, summit: true, claimed: false, disputed: false, oxygen: true, died: false },
];

const siteMeta = { peakCount: 3, expeditionCount: 4, memberRowCount: 4, coverageStart: 1990, coverageEnd: 2021 };

module.exports = { expeditions, peaks, people, members, siteMeta };
