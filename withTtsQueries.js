const { withAndroidManifest } = require('@expo/config-plugins');

module.exports = function withTtsQueries(config) {
  return withAndroidManifest(config, (config) => {
    const manifest = config.modResults.manifest || config.modResults;

    // Ensure manifest.queries is an array
    if (!manifest.queries) {
      manifest.queries = [];
    }

    // If there is no queries block, create one
    if (manifest.queries.length === 0) {
      manifest.queries.push({ intent: [] });
    }

    // Get the first queries block
    const queriesBlock = manifest.queries[0];

    // Ensure queriesBlock.intent is an array
    if (!queriesBlock.intent) {
      queriesBlock.intent = [];
    }

    // Check if the TTS_SERVICE intent already exists to avoid duplicates
    const hasTtsIntent = queriesBlock.intent.some((intent) => {
      return intent.action && intent.action.some((action) => {
        return action.$ && action.$['android:name'] === 'android.intent.action.TTS_SERVICE';
      });
    });

    if (!hasTtsIntent) {
      queriesBlock.intent.push({
        action: [{ $: { 'android:name': 'android.intent.action.TTS_SERVICE' } }],
      });
    }

    return config;
  });
};
