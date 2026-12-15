package com.example.demo.config;

import com.example.demo.models.Cliente;
import com.example.demo.models.Empleado;
import com.example.demo.models.Usuario;
import com.example.demo.models.Venta;
import com.example.demo.repository.ClienteRepository;
import com.example.demo.repository.EmpleadoRepository;
import com.example.demo.repository.UsuarioRepository;
import com.example.demo.repository.VentaRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.time.LocalDateTime;
import java.util.List;

/**
 * Datos de demostración: se cargan al iniciar si la base de datos está vacía,
 * para que el dashboard muestre métricas y gráficos realistas desde el primer segundo.
 */
@Configuration
public class DataInitializer {

    @Bean
    public CommandLineRunner initData(
            ClienteRepository clienteRepository,
            EmpleadoRepository empleadoRepository,
            UsuarioRepository usuarioRepository,
            VentaRepository ventaRepository) {
        return args -> {
            if (clienteRepository.count() > 0) {
                return;
            }

            List<Cliente> clientes = clienteRepository.saveAll(List.of(
                    new Cliente(0, "VIP", "Camila Torres Mendoza", "73829104", "987654321"),
                    new Cliente(0, "Regular", "Valeria Quispe Salazar", "45902183", "912345678"),
                    new Cliente(0, "Mayorista", "Luciana Fernández Vega", "80123456", "998877665"),
                    new Cliente(0, "VIP", "Isabella Rojas Paredes", "70451236", "945112233"),
                    new Cliente(0, "Regular", "Daniela Huamán Castro", "72019384", "956778899"),
                    new Cliente(0, "VIP", "Mariana Céspedes Ríos", "71837465", "934556677")));

            Empleado e1 = new Empleado(0, "Ana", "Gómez Ramos", "71234567", "ana.gomez@gemelasboutique.com");
            Empleado e2 = new Empleado(0, "Carla", "Pérez Morales", "78901234", "carla.perez@gemelasboutique.com");
            Empleado e3 = new Empleado(0, "Sofía", "Pineda Ríos", "71829304", "sofia.pineda@gemelasboutique.com");
            empleadoRepository.saveAll(List.of(e1, e2, e3));

            Usuario u1 = new Usuario(0, "Ana", "Gómez Ramos", "71234567", "admin@gemelasboutique.com", e1);
            Usuario u2 = new Usuario(0, "Carla", "Pérez Morales", "78901234", "carla.user@gemelasboutique.com", e2);
            Usuario u3 = new Usuario(0, "Sofía", "Pineda Ríos", "71829304", "sofia.user@gemelasboutique.com", e3);
            usuarioRepository.saveAll(List.of(u1, u2, u3));

            // Ventas repartidas en los últimos 7 días para alimentar el gráfico del dashboard
            LocalDateTime now = LocalDateTime.now();
            double[][] seed = {
                    {6, 249.90}, {6, 185.00}, {5, 520.50}, {5, 145.00}, {4, 378.40},
                    {4, 89.00}, {3, 612.80}, {3, 230.10}, {2, 249.90}, {2, 455.20},
                    {1, 320.00}, {1, 198.50}, {1, 710.30}, {0, 275.00}, {0, 389.90},
                    // semana anterior (para la comparativa del dashboard)
                    {8, 210.00}, {9, 345.50}, {10, 189.90}, {11, 402.00}, {12, 260.40}, {13, 520.00}, {13, 145.00}, {10, 298.00},
                    {8, 612.00}, {9, 480.00}, {11, 355.00}, {12, 398.00}
            };
            for (int i = 0; i < seed.length; i++) {
                Cliente c = clientes.get(i % clientes.size());
                Usuario u = (i % 3 == 0) ? u2 : (i % 3 == 1) ? u3 : u1;
                LocalDateTime fecha = now.minusDays((long) seed[i][0]).minusHours(i % 5 + 1);
                ventaRepository.save(new Venta(0, fecha, seed[i][1], c, u));
            }
        };
    }
}
