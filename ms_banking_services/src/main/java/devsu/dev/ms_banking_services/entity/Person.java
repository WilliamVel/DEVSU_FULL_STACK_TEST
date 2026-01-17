package devsu.dev.ms_banking_services.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.*;
import lombok.*;
import lombok.experimental.SuperBuilder;

@Entity
@Table(name = "person")
@SuperBuilder
@Inheritance(strategy = InheritanceType.JOINED)
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public abstract class Person {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank(message = "Name is mandatory")
    @Size(max = 100, message = "Name cannot exceed 100 characters")
    @Column(nullable = false, length = 100)
    private String name;

    @NotBlank(message = "Gender is mandatory")
    @Column(nullable = false, length = 20)
    private String gender;

    @NotNull(message = "Age is mandatory")
    @Min(value = 0, message = "Age cannot be negative")
    @Max(value = 150, message = "Age cannot be greater than 150")
    @Column(nullable = false)
    private Integer age;

    @NotBlank(message = "Identification is mandatory")
    @Column(nullable = false, unique = true, length = 50)
    private String identification;

    @Size(max = 200, message = "Address cannot exceed 200 characters")
    @Column(length = 200)
    private String address;

    @NotBlank(message = "Phone is mandatory")
    @Pattern(regexp = "^[0-9]{7,15}$", message = "Phone must contain between 7 and 15 digits")
    @Column(nullable = false, length = 50)
    private String phone;
}
