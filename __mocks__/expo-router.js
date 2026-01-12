module.exports = {
  useRouter: () => ({
    replace: jest.fn(),
    push: jest.fn(),
    back: jest.fn(),
  }),
  usePathname: () => '/',
  Link: ({ children }) => children,
};
export const useRouter = () => ({
  push: jest.fn(),
  replace: jest.fn(),
  back: jest.fn(),
});
export const usePathname = () => '/';
