const React = require('react');
const { Text } = require('react-native');

function IconMock(props) {
  return React.createElement(Text, null, props.name || null);
}

module.exports = {
  Feather: IconMock,
  MaterialIcons: IconMock,
  FontAwesome: IconMock,
  Ionicons: IconMock,
};

// also provide a default export shape for ESM imports
module.exports.default = module.exports;
