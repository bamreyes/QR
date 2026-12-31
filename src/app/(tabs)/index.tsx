import { Redirect, type Href } from "expo-router";

export default function TabsIndexRedirect() {
  return <Redirect href={"/(tabs)/receive" as Href} />;
}
