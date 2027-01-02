export const requestStatuses = ['Pending', 'InProgress', 'Resolved'];

const labels = {
  Pending: 'Pending',
  InProgress: 'In Progress',
  Resolved: 'Resolved',
};

export function statusLabel(status) {
  return labels[status] || status;
}
