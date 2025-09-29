import React from "react";

function Login() {
    return (
        <div>
            <h1>Login Page</h1>
            <form>
                <label>Gmail :</label>
                <input type="text" name="gmail" />
                <br />
                <label>Password:</label>
                <input type="password" name="password" />
            </form>
        </div>
    )
}
export default Login;