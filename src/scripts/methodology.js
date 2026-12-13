const metadataFields = {
  archiveRelease: document.querySelector('#archive-release-fact'),
  buildDate: document.querySelector('#build-date-fact'),
};

function showMetadata(id, value, field) {
  if (!value || !field) return;
  document.querySelector('#' + id).textContent = value;
  field.hidden = false;
}

fetch('site_meta.json').then(response => {
  if (!response.ok) throw Error('Snapshot metadata is unavailable');
  return response.json();
}).then(meta => {
  document.querySelector('#coverage-years').textContent = meta.coverageStart && meta.coverageEnd ? meta.coverageStart + '–' + meta.coverageEnd : 'Not recorded';
  document.querySelector('#peak-count').textContent = Number(meta.peakCount || 0).toLocaleString();
  document.querySelector('#expedition-count').textContent = Number(meta.expeditionCount || 0).toLocaleString();
  document.querySelector('#member-row-count').textContent = Number(meta.memberRowCount || 0).toLocaleString();
  showMetadata('archive-release', meta.archiveRelease, metadataFields.archiveRelease);
  showMetadata('build-date', meta.buildDate, metadataFields.buildDate);
  document.querySelector('#snapshot-status').textContent = 'Metadata loaded';
}).catch(error => {
  document.querySelector('#snapshot-status').textContent = error.message;
  document.querySelector('#metadata-note').textContent = 'Coverage metadata could not be loaded for this snapshot.';
});
