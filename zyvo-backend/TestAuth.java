import org.springframework.security.authentication.dao.DaoAuthenticationProvider;
import java.lang.reflect.Constructor;
import java.lang.reflect.Method;
public class TestAuth {
    public static void main(String[] args) {
        for(Constructor<?> c : DaoAuthenticationProvider.class.getConstructors()) {
            System.out.println("Constructor: " + c);
        }
        for(Method m : DaoAuthenticationProvider.class.getMethods()) {
            if(m.getName().toLowerCase().contains("password")) {
                System.out.println("Method: " + m);
            }
        }
    }
}
