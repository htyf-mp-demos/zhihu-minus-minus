import Icon from 'react-native-vector-icons/Ionicons';
import {cssInterop} from 'nativewind';
export const Ionicons: any = Icon;
cssInterop(Ionicons, {className: 'style'});
