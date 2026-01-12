import * as React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import Collapsible from '../Collapsible';

describe('Collapsible', () => {
  it('inicia fechado e depois abre ao clicar', () => {
    const { getByTestId, queryByTestId } = render(
      <Collapsible title="Mais">
        <></>
      </Collapsible>
    );

    // começa fechado
    expect(queryByTestId('collapsible-content')).toBeFalsy();

    // clica para abrir
    fireEvent.press(getByTestId('collapsible-toggle'));

    // agora está aberto
    expect(queryByTestId('collapsible-content')).toBeTruthy();
  });
});
