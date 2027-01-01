// The reminders are local, so the app needs no push permission from Apple. expo-notifications adds one; take it away.
const { withEntitlementsPlist } = require('expo/config-plugins');
module.exports = config => withEntitlementsPlist(config, c => { delete c.modResults['aps-environment']; return c; });
