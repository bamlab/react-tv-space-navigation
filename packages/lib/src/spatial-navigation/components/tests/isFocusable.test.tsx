import { render, RenderResult } from '@testing-library/react-native';
import { Text, View } from 'react-native';
import { DefaultFocus } from '../../context/DefaultFocusContext';
import { SpatialNavigationNode } from '../Node';
import { SpatialNavigationRoot } from '../Root';
import { SpatialNavigationView } from '../View';
import { TestButton } from './TestButton';
import './helpers/configureTestRemoteControl';
import testRemoteControlManager from './helpers/testRemoteControlManager';

type ToggleableButtonProps = { title: string; isFocusable: boolean; onBlur?: () => void };

const ToggleableButton = ({ title, isFocusable, onBlur }: ToggleableButtonProps) => (
  // @ts-expect-error isFocused is not typed when isFocusable is a dynamic boolean
  <SpatialNavigationNode isFocusable={isFocusable} onBlur={onBlur}>
    {({ isFocused }: { isFocused: boolean }) => (
      <View
        accessible
        accessibilityRole="button"
        accessibilityLabel={title}
        accessibilityState={{ selected: isFocused }}
      >
        <Text>{title}</Text>
      </View>
    )}
  </SpatialNavigationNode>
);

const TestScreen = ({ isFocusable, onBlur }: { isFocusable: boolean; onBlur?: () => void }) => (
  <SpatialNavigationRoot>
    <DefaultFocus>
      <SpatialNavigationView direction="horizontal">
        <TestButton title="button 1" />
        <ToggleableButton title="button 2" isFocusable={isFocusable} onBlur={onBlur} />
        <TestButton title="button 3" />
      </SpatialNavigationView>
    </DefaultFocus>
  </SpatialNavigationRoot>
);

const SingleButtonScreen = ({
  isFocusable,
  onBlur,
}: {
  isFocusable: boolean;
  onBlur?: () => void;
}) => (
  <SpatialNavigationRoot>
    <DefaultFocus>
      <ToggleableButton title="button" isFocusable={isFocusable} onBlur={onBlur} />
    </DefaultFocus>
  </SpatialNavigationRoot>
);

const NestedScreen = ({ isFocusable }: { isFocusable: boolean }) => (
  <SpatialNavigationRoot>
    <SpatialNavigationView direction="horizontal">
      <DefaultFocus>
        <TestButton title="button 1" />
      </DefaultFocus>
      <SpatialNavigationNode isFocusable={isFocusable}>
        {() => (
          <View>
            <TestButton title="nested button" />
          </View>
        )}
      </SpatialNavigationNode>
    </SpatialNavigationView>
  </SpatialNavigationRoot>
);

const expectFocus = (component: RenderResult, title: string) =>
  expect(component.getByRole('button', { name: title })).toBeSelected();
const expectNoFocus = (component: RenderResult, title: string) =>
  expect(component.getByRole('button', { name: title })).not.toBeSelected();

describe('SpatialNavigationNode isFocusable updates', () => {
  it('makes the node reachable when isFocusable becomes true', () => {
    const component = render(<TestScreen isFocusable={false} />);
    component.rerender(<TestScreen isFocusable />);

    expectFocus(component, 'button 1');
    testRemoteControlManager.handleRight();
    expectFocus(component, 'button 2');
  });

  it('skips the node when isFocusable becomes false', () => {
    const component = render(<TestScreen isFocusable />);
    component.rerender(<TestScreen isFocusable={false} />);

    testRemoteControlManager.handleRight();
    expectNoFocus(component, 'button 2');
    expectFocus(component, 'button 3');
  });

  it('moves the focus away when the focused node becomes non focusable', () => {
    const onBlur = jest.fn();
    const component = render(<TestScreen isFocusable onBlur={onBlur} />);
    testRemoteControlManager.handleRight();
    expectFocus(component, 'button 2');

    component.rerender(<TestScreen isFocusable={false} onBlur={onBlur} />);
    expectNoFocus(component, 'button 2');
    expectFocus(component, 'button 3');
    expect(onBlur).toHaveBeenCalledTimes(1);
  });

  it('blurs the node when it was the only focusable one, and focuses it again afterwards', () => {
    const onBlur = jest.fn();
    const component = render(<SingleButtonScreen isFocusable onBlur={onBlur} />);
    expectFocus(component, 'button');

    component.rerender(<SingleButtonScreen isFocusable={false} onBlur={onBlur} />);
    expectNoFocus(component, 'button');
    expect(onBlur).toHaveBeenCalledTimes(1);

    component.rerender(<SingleButtonScreen isFocusable onBlur={onBlur} />);
    expectFocus(component, 'button');
  });

  it('grabs the default focus when the node becomes focusable and nothing is focused', () => {
    const component = render(<SingleButtonScreen isFocusable={false} />);
    component.rerender(<SingleButtonScreen isFocusable />);
    expectFocus(component, 'button');
  });

  it('keeps the children registered', () => {
    const component = render(<NestedScreen isFocusable />);
    component.rerender(<NestedScreen isFocusable={false} />);

    testRemoteControlManager.handleRight();
    expectFocus(component, 'nested button');
  });
});
