import * as React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import SideMenu from '../SideMenu';

describe('SideMenu', () => {
  it('chama onClose ao clicar fora (no backdrop)', () => {
    const onCloseMock = jest.fn();

    const { getByTestId } = render(
      <SideMenu visible={true} onClose={onCloseMock} />
    );

    // encontra o backdrop (usa testID no componente original)
    fireEvent.press(getByTestId('sidemenu-backdrop'));

    // verifica se onClose foi chamado
    expect(onCloseMock).toHaveBeenCalled();
  });
});
