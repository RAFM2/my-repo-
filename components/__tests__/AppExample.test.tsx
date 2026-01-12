import * as React from 'react';
import renderer from 'react-test-renderer';
import { Text } from 'react-native';

it('renderiza corretamente', () => {
  const tree = renderer.create(<Text>Olá, testes!</Text>).toJSON();
  expect(tree).toMatchSnapshot();
});
