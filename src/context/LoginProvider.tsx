import { Children, Dispatch, SetStateAction, createContext, useContext, useEffect, useState } from "react";
import { jwtDecode, JwtPayload } from "jwt-decode";
import AsyncStorage from "@react-native-async-storage/async-storage";


export type UserData = {
    name: string;
    email: string;
    phone: number;
    password: string;
    fcmToken: string;
    address: string;
    createdAt: string;
    id: number;
    roles: string;
    status: boolean;
    wallet_amount: number
}

export interface LoginContextInterface {
    isLoggedIn: boolean;
    setIsLoggedIn: React.Dispatch<React.SetStateAction<boolean>>;
    user: UserData | null;
    setUser: React.Dispatch<React.SetStateAction<UserData | null>>;
    role: string;
    setRole: React.Dispatch<React.SetStateAction<string>>;
    refresh: boolean;
    setRefresh: React.Dispatch<React.SetStateAction<boolean>>;
    notify: boolean;
    setNotify: React.Dispatch<React.SetStateAction<boolean>>;
    appToken: string,
}

type LoginProviderProps = {
    children: React.ReactNode
}

export const LoginContext = createContext<Partial<LoginContextInterface>>({})

export default function LoginProvider({ children }: LoginProviderProps) {
    // const [user, setUser] = useState<User | any>()

    const [isLoggedIn, setIsLoggedIn] = useState<boolean>(false);
    const [user, setUser] = useState<UserData | null | any>(null);
    const [role, setRole] = useState<string>('emp');
    const [refresh, setRefresh] = useState<boolean | any>(false);
    const [appToken, setAppToken] = useState<string | undefined>('')
    const [notify, setNotify] = useState<boolean>(false);
    const date = new Date();

    const getTokenFromLocalstorage = async () => {
        try {
            const check = await AsyncStorage.getItem('isLogin');
            const token = await AsyncStorage.getItem('token')
            const user = await AsyncStorage.getItem('order-user')
            console.log(check, "this is check")

            if (token) {
                setAppToken(token)
                setUser(user)
            }
            if (check) {
                setIsLoggedIn(true)
            } else {
                setIsLoggedIn(false)

            }
            // const token = await AsyncStorage.getItem('token');

            // if (token) {
            //     setIsLoggedIn(true)
            //     const decodedToken = jwtDecode<JwtPayload | undefined | any>(token);
            //     setAppToken(token)
            //     if (decodedToken && decodedToken.exp) {
            //         if (decodedToken.exp * 1000 < date.getTime()) {
            //             setIsLoggedIn(false);
            //             await AsyncStorage.removeItem('token');
            //         } else {
            //             // console.log("result: ", decodedToken.result);

            //             setUser(decodedToken.result as UserData); // Assuming result is the user data
            //             setIsLoggedIn(true);
            //         }
            //     } else {
            //         setIsLoggedIn(false);
            //     }
            // } else {
            //     setIsLoggedIn(false);
            // }
        } catch (error) {
            console.log('error on logical condition: ', error);
        }
    };

    useEffect(() => {
        getTokenFromLocalstorage();
    }, [isLoggedIn]);



    return (
        <LoginContext.Provider value={{ isLoggedIn, setIsLoggedIn, user, setUser, role, setRole, refresh, setRefresh, notify, setNotify, appToken }}>{children}</LoginContext.Provider>
    )
}

export const useLogin = (): Partial<LoginContextInterface | any> => {
    const context = useContext(LoginContext);
    if (context === undefined) {
        throw new Error("useLogin must be used within a LoginProvider");
    }
    return context;
};