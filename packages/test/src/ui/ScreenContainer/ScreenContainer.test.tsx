/// <reference types="jest" />
import { Text } from 'react-native';
import renderer, { act } from 'react-test-renderer';
import { ScreenContainer } from '@eywaria-tpl-expo/app/ui';

describe('ScreenContainer', () => {
  it('renders its children', () => {
    let tree: renderer.ReactTestRenderer;

    act(() => {
      tree = renderer.create(
        <ScreenContainer>
          <Text>Hello</Text>
        </ScreenContainer>,
      );
    });

    const text = tree!.root.findByType(Text);
    expect(text.props.children).toBe('Hello');
  });
});
