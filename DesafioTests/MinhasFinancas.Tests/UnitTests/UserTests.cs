using MinhasFinancas.Domain.Entities;

namespace MinhasFinancas.Tests.UnitTests;

public class UserTests
{
  [Fact]
public void Deve_Identificar_Bug_De_Receita_Para_Menor_De_Idade()
{
    var usuario = new Pessoa 
    { 
        Nome = "Tatiana", 
        Email = "teste@teste.com", 
        DataNascimento = new DateTime(2011, 1, 1) 
    };

    bool ehMaiorDeIdade = (DateTime.Now.Year - usuario.DataNascimento.Year) >= 18;

    Assert.False(usuario.EhMaiorDeIdade(), "O sistema não deveria permitir receitas para menores de 18 anos.");
}

}