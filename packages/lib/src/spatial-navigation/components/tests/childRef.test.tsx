import { render } from '@testing-library/react-native';
import { createRef } from 'react';
import { View } from 'react-native';
import { SpatialNavigationNode } from '../Node';
import { SpatialNavigationRoot } from '../Root';
import './helpers/configureTestRemoteControl';

const renderWithChildRef = (ref: React.Ref<View>) =>
  render(
    <SpatialNavigationRoot>
      <SpatialNavigationNode isFocusable>{() => <View ref={ref} />}</SpatialNavigationNode>
    </SpatialNavigationRoot>,
  );

describe('SpatialNavigationNode child ref', () => {
  it('forwards an object ref without triggering the React 19 element.ref warning', () => {
    const consoleError = jest.spyOn(console, 'error').mockImplementation(() => undefined);
    const ref = createRef<View>();

    renderWithChildRef(ref);

    expect(ref.current).not.toBeNull();
    expect(consoleError).not.toHaveBeenCalled();
    consoleError.mockRestore();
  });

  it('forwards a callback ref', () => {
    const ref = jest.fn();

    renderWithChildRef(ref);

    expect(ref).toHaveBeenCalledWith(expect.anything());
  });
});
