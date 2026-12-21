declare module "catalogRemote/ProductList" {
  const Component: import("react").FunctionComponent<
    import("../../../shared/catalog").ProductListProps
  >;
  export default Component;
}

declare module "catalogRemote/ReportPanel" {
  const Component: import("react").FunctionComponent<
    import("../../../shared/catalog").CatalogProps
  >;
  export default Component;
}
